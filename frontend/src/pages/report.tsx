import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, CheckCircle2, Loader2, Megaphone, RefreshCw } from "lucide-react";
import { api, isLoggedIn } from "@/lib/api";
import { useLocale } from "@/components/theme/locale-provider";

const REPORT_TYPES = [
  { value: "datamisinfo", label: "Data Misinformation" },
  { value: "security", label: "Security Concerns" },
  { value: "sysvuln", label: "System Vulnerability" },
  { value: "racist", label: "Racism" },
  { value: "bias", label: "Personal Bias" },
] as const;

type PublicReport = {
  id: string;
  title: string;
  content: string;
  type: string;
  report_source: { url?: string } | null;
  done: boolean;
  date_added?: string;
};

function labelFor(type: string): string {
  return REPORT_TYPES.find((t) => t.value === type)?.label ?? type;
}

export default function ReportPage() {
  const { t } = useLocale();
  const loggedIn = isLoggedIn();
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [type, setType] = useState<string>("datamisinfo");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [reportSource, setReportSource] = useState("");
  const [email, setEmail] = useState("");
  const [reports, setReports] = useState<PublicReport[]>([]);
  const [loadingReports, setLoadingReports] = useState(true);

  const input =
    "mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";

  useEffect(() => {
    let active = true;
    api
      .get<PublicReport[]>("/api/report")
      .then((res) => {
        if (active) setReports(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        if (active) setReports([]);
      })
      .finally(() => {
        if (active) setLoadingReports(false);
      });
    return () => {
      active = false;
    };
  }, [status === "success"]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg("");
    if (!title.trim() || !content.trim()) {
      setStatus("error");
      setErrorMsg("Title and details are required.");
      return;
    }
    if (!loggedIn && !email.trim()) {
      setStatus("error");
      setErrorMsg("Email is required for guest reports.");
      return;
    }
    setStatus("submitting");
    try {
      await api.post("/api/report/submit", {
        type,
        title: title.trim(),
        content: content.trim(),
        report_source: reportSource.trim(),
        unauth_email: email.trim(),
      });
      setStatus("success");
      setTitle("");
      setContent("");
      setReportSource("");
      setEmail("");
    } catch (err: unknown) {
      setStatus("error");
      setErrorMsg(
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
          (err instanceof Error ? err.message : "Failed to submit report."),
      );
    }
  }

  return (
    <div className="bg-background">
      <div className="mx-auto max-w-5xl px-4 py-16">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("home") === "Home" ? "Back to home" : t("home")}
        </Link>

        <header className="mt-8">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">
            Community reporting
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Submit a report
          </h1>
          <p className="mt-4 max-w-3xl text-muted">
            Anyone can send a report - no account needed. Reports are{" "}
            <span className="font-medium text-foreground">public</span> so the community can see
            what has been flagged, and maintainers review each one.
          </p>
        </header>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-surface p-6">
            <div className="flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-primary" aria-hidden />
              <h2 className="text-base font-semibold text-foreground">Report details</h2>
            </div>

            {status === "success" ? (
              <div className="mt-6 rounded-lg border border-primary/20 bg-primary/5 p-4">
                <p className="font-medium text-foreground">Report submitted</p>
                <p className="mt-1 text-sm text-muted">
                  Your report is now public and will be reviewed by maintainers.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-4 inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-white"
                >
                  Submit another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground">
                    Report type <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className={input}
                  >
                    {REPORT_TYPES.map((rt) => (
                      <option key={rt.value} value={rt.value}>
                        {rt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    maxLength={200}
                    className={input}
                    placeholder="Short summary of the report"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground">
                    Details <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    required
                    rows={6}
                    className={input}
                    placeholder="Describe what happened and include any useful references."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground">
                    Source / reference link
                  </label>
                  <input
                    value={reportSource}
                    onChange={(e) => setReportSource(e.target.value)}
                    className={input}
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground">
                    Your email {loggedIn ? "(optional)" : <span className="text-red-500">*</span>}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required={!loggedIn}
                    className={input}
                    placeholder="you@example.com"
                  />
                  <p className="mt-1.5 text-xs text-muted">
                    Only used so maintainers can follow up. Not shown in the public feed.
                  </p>
                </div>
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
                    "Submit report"
                  )}
                </button>
              </form>
            )}
          </div>

          <div className="rounded-xl border border-border bg-surface p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-foreground">Public reports</h2>
              <button
                type="button"
                onClick={() => {
                  setLoadingReports(true);
                  api
                    .get<PublicReport[]>("/api/report")
                    .then((res) => setReports(Array.isArray(res.data) ? res.data : []))
                    .catch(() => setReports([]))
                    .finally(() => setLoadingReports(false));
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-primary"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden /> Refresh
              </button>
            </div>

            {loadingReports ? (
              <p className="mt-6 flex items-center gap-2 text-sm text-muted">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading reports...
              </p>
            ) : reports.length === 0 ? (
              <p className="mt-6 rounded-lg border border-dashed border-border px-4 py-10 text-center text-sm text-muted">
                No reports yet. Be the first to submit one.
              </p>
            ) : (
              <ul className="mt-5 max-h-[620px] space-y-3 overflow-auto pr-1">
                {reports.map((report) => (
                  <li key={report.id} className="rounded-lg border border-border bg-background p-4">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-medium text-foreground">{report.title}</p>
                      {report.done && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                          <CheckCircle2 className="h-3 w-3" aria-hidden /> Resolved
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs font-medium uppercase tracking-wide text-primary">
                      {labelFor(report.type)}
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-muted">{report.content}</p>
                    {report.report_source?.url && (
                      <a
                        href={report.report_source.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="mt-2 inline-block break-all text-xs font-medium text-primary hover:underline"
                      >
                        Source link
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
