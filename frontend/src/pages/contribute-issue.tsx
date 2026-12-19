import { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router";
import { ArrowLeft, Loader2, MessageSquareText } from "lucide-react";
import { api, isLoggedIn } from "@/lib/api";
import { useLocale } from "@/components/theme/locale-provider";

const CATEGORIES = [
  { value: "Contacts & Hotlines", label: "Contacts & hotlines" },
  { value: "City Services", label: "City services" },
  { value: "Data Verification / Correction", label: "Data verification / correction" },
  { value: "Budget / Project", label: "Budget / project" },
  { value: "Report / Document", label: "Report / document" },
  { value: "Other", label: "Other / general issue" },
];

export default function ContributeIssuePage() {
  const { t } = useLocale();
  const loggedIn = isLoggedIn();
  const [searchParams] = useSearchParams();
  const requestedCategory = searchParams.get("category") ?? "";
  const initialCategory = CATEGORIES.some((c) => c.value === requestedCategory)
    ? requestedCategory
    : "";
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [source, setSource] = useState("");
  const [supportingDocument, setSupportingDocument] = useState("");
  const [consent, setConsent] = useState(false);

  const input =
    "mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";

  if (!loggedIn) return <Navigate to="/contributors" replace />;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg("");
    if (!category || !title.trim() || !details.trim()) {
      setStatus("error");
      setErrorMsg("Category, title, and details are required.");
      return;
    }
    const urls = [source, supportingDocument].map((s) => s.trim()).filter(Boolean);
    const bad = urls.find((u) => !/^https?:\/\/.+/i.test(u));
    if (bad) {
      setStatus("error");
      setErrorMsg(`Invalid URL: ${bad}`);
      return;
    }
    if (!consent) {
      setStatus("error");
      setErrorMsg("Please confirm the source/validity checkbox.");
      return;
    }
    setStatus("submitting");
    try {
      await api.post("/api/contribute", {
        category,
        title: title.trim(),
        details: details.trim(),
        source: source.trim(),
        supportingDocument: supportingDocument.trim(),
      });
      setStatus("success");
    } catch (err: unknown) {
      setStatus("error");
      setErrorMsg(
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
          (err instanceof Error ? err.message : "Failed to submit contribution."),
      );
    }
  }

  return (
    <div className="bg-background">
      <div className="mx-auto max-w-3xl px-4 py-16">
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
            Submit an issue or suggestion
          </h1>
          <p className="mt-4 text-muted">
            Use this form instead of opening a GitHub issue. Report missing contacts, outdated
            service requirements, incorrect data, or anything else that needs review. It stays{" "}
            <span className="font-medium text-foreground">hidden until approved in discussion</span>.
          </p>
        </header>

        <div className="mt-8 rounded-xl border border-border bg-surface p-6">
          {status === "success" ? (
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
              <p className="font-medium text-foreground">Submitted for review</p>
              <p className="mt-1 text-sm text-muted">
                A discussion thread was created. It will be reviewed before anything is published.
              </p>
              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStatus("idle");
                    setTitle("");
                    setDetails("");
                    setSource("");
                    setSupportingDocument("");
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
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                  className={input}
                >
                  <option value="">Select a category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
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
                  placeholder="Short summary of the issue or suggestion"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground">
                  Details <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  required
                  rows={6}
                  className={input}
                  placeholder="What needs to be added, corrected, or updated? Include the correct information if you have it."
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-foreground">
                    Source URL
                  </label>
                  <input
                    type="url"
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    className={input}
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground">
                    Supporting document URL
                  </label>
                  <input
                    type="url"
                    value={supportingDocument}
                    onChange={(e) => setSupportingDocument(e.target.value)}
                    className={input}
                    placeholder="https://..."
                  />
                </div>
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
                  I confirm the details are accurate and from a{" "}
                  <span className="font-medium text-foreground">reliable source</span>.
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
                    <MessageSquareText className="h-4 w-4" aria-hidden /> Submit for discussion
                  </>
                )}
              </button>
              <p className="text-xs text-muted">Pending until reviewed in discussion.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
