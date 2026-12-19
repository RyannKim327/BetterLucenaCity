import { useState } from "react";
import { Link, Navigate } from "react-router";
import { ArrowLeft, FileJson, Loader2, Table as TableIcon, Upload } from "lucide-react";
import { api, isLoggedIn } from "@/lib/api";
import { useLocale } from "@/components/theme/locale-provider";

type ParsedRow = Record<string, string>;

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuote = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuote = !inQuote;
    } else if (ch === "," && !inQuote) {
      out.push(cur.trim().replace(/^"|"$/g, ""));
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim().replace(/^"|"$/g, ""));
  return out;
}

function parseCsv(text: string): { headers: string[]; rows: ParsedRow[] } {
  const lines = text.trim().split(/\r?\n/).filter((l) => l.trim() !== "");
  if (lines.length === 0) return { headers: [], rows: [] };
  const headers = splitCsvLine(lines[0]);
  const rows: ParsedRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const values = splitCsvLine(lines[i]);
    const row: ParsedRow = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] ?? "";
    });
    rows.push(row);
  }
  return { headers, rows };
}

function parseJson(text: string): { headers: string[]; rows: ParsedRow[] } {
  const data: unknown = JSON.parse(text);
  const arr = Array.isArray(data) ? data : [data];
  if (arr.length === 0) return { headers: [], rows: [] };
  const headers = Array.from(
    new Set(arr.flatMap((item) => Object.keys(item as Record<string, unknown>))),
  );
  const rows: ParsedRow[] = arr.map((item) => {
    const record = item as Record<string, unknown>;
    const row: ParsedRow = {};
    headers.forEach((h) => {
      const value = record[h];
      row[h] = value == null ? "" : String(value);
    });
    return row;
  });
  return { headers, rows };
}

export default function ContributeTransparencyPage() {
  const { t } = useLocale();
  const loggedIn = isLoggedIn();
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [dataSource, setDataSource] = useState("");
  const [fileName, setFileName] = useState("");
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [consent, setConsent] = useState(false);

  const input =
    "mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";

  if (!loggedIn) return <Navigate to="/contributors" replace />;

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setErrorMsg("");
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result ?? "");
        let parsed: { headers: string[]; rows: ParsedRow[] };
        if (file.name.toLowerCase().endsWith(".json")) {
          parsed = parseJson(text);
        } else {
          parsed = parseCsv(text);
        }
        if (parsed.headers.length === 0 || parsed.rows.length === 0) {
          throw new Error("No table data found. Check the file format.");
        }
        setHeaders(parsed.headers);
        setRows(parsed.rows);
      } catch (err) {
        setHeaders([]);
        setRows([]);
        setErrorMsg(err instanceof Error ? err.message : "Failed to parse file.");
      }
    };
    reader.readAsText(file);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg("");
    const urls = dataSource
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const bad = urls.find((u) => !/^https?:\/\/.+/i.test(u));
    if (bad) {
      setStatus("error");
      setErrorMsg(`Invalid reference URL: ${bad}`);
      return;
    }
    if (
      !title.trim() ||
      !department.trim() ||
      !year.trim() ||
      headers.length === 0 ||
      rows.length === 0
    ) {
      setStatus("error");
      setErrorMsg("Provide a title, department, year, and a valid CSV/JSON file.");
      return;
    }
    const parsedYear = Number(year);
    if (!Number.isFinite(parsedYear) || parsedYear < 1900 || parsedYear > 2100) {
      setStatus("error");
      setErrorMsg("Provide a valid year (e.g., 2026).");
      return;
    }
    if (!consent) {
      setStatus("error");
      setErrorMsg("Please confirm the source/validity checkbox.");
      return;
    }
    setStatus("submitting");
    try {
      await api.post("/api/contribute/transparency/local-budget", {
        title: title.trim(),
        content: description.trim(),
        department: department.trim(),
        year: parsedYear,
        data: rows,
        data_source: urls,
      });
      setStatus("success");
    } catch (err: unknown) {
      setStatus("error");
      setErrorMsg(
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
          (err instanceof Error ? err.message : "Failed to submit dataset."),
      );
    }
  }

  return (
    <div className="bg-background">
      <div className="mx-auto max-w-4xl px-4 py-16">
        <Link
          to="/contribute"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("home") === "Home" ? "Back to contribute" : t("home")}
        </Link>

        <header className="mt-8">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">
            Community contribution
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Transparency data
          </h1>
          <p className="mt-4 text-muted">
            Share a budget, procurement, or project dataset. We extract the rows from your
            CSV/JSON file and send them for validation. It stays{" "}
            <span className="font-medium text-foreground">hidden until approved in discussion</span>.
          </p>
        </header>

        <div className="mt-8 rounded-xl border border-border bg-surface p-6">
          {status === "success" ? (
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
              <p className="font-medium text-foreground">Submitted for validation</p>
              <p className="mt-1 text-sm text-muted">
                Saved as pending and a discussion thread was created. It will be public only
                after approval.
              </p>
              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStatus("idle");
                    setTitle("");
                    setDescription("");
                    setRows([]);
                    setHeaders([]);
                    setFileName("");
                    setConsent(false);
                  }}
                  className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-white"
                >
                  Submit another
                </button>
                <Link
                  to="/contribute"
                  className="inline-flex h-10 items-center rounded-lg border border-border px-4 text-sm font-medium text-foreground"
                >
                  Back
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-foreground">
                    Dataset title <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className={input}
                    placeholder="e.g., Q1 2026 Budget Utilization - Lucena City"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground">
                    Department / Office <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    required
                    className={input}
                    placeholder="e.g., City Budget Office"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground">
                    Year <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    required
                    inputMode="numeric"
                    className={input}
                    placeholder="2026"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-foreground">Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={2}
                    className={input}
                    placeholder="What the dataset contains, its coverage, and how it was verified."
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-foreground">
                    Reference links
                  </label>
                  <input
                    value={dataSource}
                    onChange={(e) => setDataSource(e.target.value)}
                    className={input}
                    placeholder="https://lucena.gov.ph/transparency/..., https://..."
                  />
                  <p className="mt-1.5 text-xs text-muted">
                    Separate multiple URLs with commas. Needed for validation.
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-foreground">
                    CSV or JSON file <span className="text-red-500">*</span>
                  </label>
                  <div className="mt-1.5 flex items-center gap-3">
                    <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-border px-4 text-sm font-medium text-foreground hover:border-primary/40">
                      <FileJson className="h-4 w-4 text-primary" aria-hidden />
                      Choose file
                      <input
                        type="file"
                        accept=".csv,.json,application/json,text/csv"
                        onChange={handleFile}
                        className="sr-only"
                      />
                    </label>
                    <span className="truncate text-xs text-muted">{fileName || "No file chosen"}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-muted">
                    Only the extracted rows are submitted - the file itself is not stored.
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-background p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <TableIcon className="h-5 w-5 text-primary" aria-hidden />
                    <h2 className="text-sm font-semibold text-foreground">
                      Extracted data preview
                    </h2>
                  </div>
                  {headers.length > 0 && (
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                      {rows.length} rows &middot; {headers.length} cols
                    </span>
                  )}
                </div>
                {headers.length === 0 ? (
                  <p className="mt-4 rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted">
                    Choose a CSV or JSON file above to preview the extracted table here.
                  </p>
                ) : (
                  <div className="mt-4 overflow-auto rounded-lg border border-border">
                    <table className="w-full min-w-[600px] text-sm">
                      <thead className="bg-surface">
                        <tr>
                          {headers.map((h) => (
                            <th
                              key={h}
                              className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {rows.slice(0, 10).map((row, idx) => (
                          <tr key={idx} className={idx % 2 === 0 ? "bg-background" : "bg-surface/50"}>
                            {headers.map((h) => (
                              <td key={h} className="max-w-[200px] truncate px-3 py-2 text-xs text-foreground">
                                {row[h] ?? ""}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {rows.length > 10 && (
                      <p className="mt-2 px-3 pb-3 text-xs text-muted">
                        Showing the first 10 of {rows.length} rows. The full dataset will be
                        submitted.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <label className="flex items-start gap-3 rounded-lg border border-border bg-background px-3 py-3 text-sm text-muted">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  required
                  className="mt-0.5 h-4 w-4 rounded border-border"
                />
                <span>
                  I confirm this data is <span className="font-medium text-foreground">valid and from a reliable source</span>{" "}
                  with reference details for validation.
                </span>
              </label>

              {status === "error" && (
                <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{errorMsg}</p>
              )}
              <button
                type="submit"
                disabled={status === "submitting"}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-medium text-white hover:opacity-90 disabled:opacity-70"
              >
                {status === "submitting" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Submitting...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" aria-hidden /> Submit data for discussion
                  </>
                )}
              </button>
              <p className="text-xs text-muted">Pending until approved in discussion.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
