import { useState } from "react";
import { Link, Navigate } from "react-router";
import { ArrowLeft, Loader2, Megaphone } from "lucide-react";
import { api, isLoggedIn } from "@/lib/api";
import { useLocale } from "@/components/theme/locale-provider";

export default function ContributeAnnouncementPage() {
  const { t } = useLocale();
  const loggedIn = isLoggedIn();
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [dateAdded, setDateAdded] = useState("");
  const [source, setSource] = useState("");
  const [dataSource, setDataSource] = useState("");
  const [consent, setConsent] = useState(false);

  if (!loggedIn) return <Navigate to="/contributors" replace />;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg("");

    const cleanTitle = title.trim();
    const cleanContent = content.trim();
    const urls = [source, ...dataSource.split(",")]
      .map((s) => s.trim())
      .filter(Boolean);

    if (!cleanTitle || !cleanContent) {
      setStatus("error");
      setErrorMsg("Title and content are required.");
      return;
    }
    if (!consent) {
      setStatus("error");
      setErrorMsg("Please confirm the source/validity checkbox before submitting.");
      return;
    }
    const bad = urls.find((u) => !/^https?:\/\/.+/i.test(u));
    if (bad) {
      setStatus("error");
      setErrorMsg(`Invalid URL: ${bad}`);
      return;
    }

    setStatus("submitting");
    try {
      const res = await api.post("/api/contribute/news/submit", {
        title: cleanTitle,
        content: cleanContent,
        date_added: dateAdded || null,
        source: urls[0] ?? "",
        data_source: urls,
      });
      const data = res.data as { discussionId?: string; id?: number };
      setStatus("success");
      setTitle("");
      setContent("");
      setDateAdded("");
      setSource("");
      setDataSource("");
      setConsent(false);
      // keep success state; show discussion reference
      (window as unknown as { __lastDiscussionId?: string }).__lastDiscussionId = data?.discussionId;
      void data;
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        (err instanceof Error ? err.message : "Failed to submit announcement.");
      setStatus("error");
      setErrorMsg(msg);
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
          <p className="text-sm font-medium uppercase tracking-wide text-primary">Community contribution</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Submit an announcement
          </h1>
          <p className="mt-4 text-muted">
            Share a factual, non-partisan public advisory or update with a reliable source.
            Submissions are <span className="font-medium text-foreground">hidden until reviewed and approved in discussion</span>.
          </p>
        </header>

        <div className="mt-8 rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-primary" aria-hidden />
            <h2 className="text-base font-semibold text-foreground">Announcement details</h2>
          </div>

          {status === "success" ? (
            <div className="mt-6 rounded-lg border border-primary/20 bg-primary/5 p-4">
              <p className="font-medium text-foreground">Submitted for validation</p>
              <p className="mt-1 text-sm text-muted">
                Your announcement was saved as pending and a discussion thread was created for review.
                It will become public only after it is approved from the discussion.
              </p>
              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-white hover:opacity-90"
                >
                  Submit another
                </button>
                <Link
                  to="/contribute"
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-border px-4 text-sm font-medium text-foreground hover:bg-background"
                >
                  Back to contribute
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="a-title" className="block text-sm font-medium text-foreground">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  id="a-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  maxLength={160}
                  placeholder="e.g., Traffic rerouting scheme effective May 1, 2026"
                  className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label htmlFor="a-content" className="block text-sm font-medium text-foreground">
                  Content <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="a-content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                  rows={8}
                  placeholder="Full advisory details (what, where, when, who is affected, and instructions)."
                  className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <p className="mt-1.5 text-xs text-muted">Include the key facts. Keep it factual and non-partisan.</p>
              </div>

              <div>
                <label htmlFor="a-date" className="block text-sm font-medium text-foreground">Date</label>
                <input
                  id="a-date"
                  type="date"
                  value={dateAdded}
                  onChange={(e) => setDateAdded(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <p className="mt-1.5 text-xs text-muted">Effective or publication date (optional).</p>
              </div>

              <div>
                <label htmlFor="a-source" className="block text-sm font-medium text-foreground">
                  Source / reference link
                </label>
                <input
                  id="a-source"
                  type="url"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  placeholder="https://lucena.gov.ph/... or official FB post URL"
                  className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label htmlFor="a-sources" className="block text-sm font-medium text-foreground">
                  Additional reference links
                </label>
                <input
                  id="a-sources"
                  value={dataSource}
                  onChange={(e) => setDataSource(e.target.value)}
                  placeholder="https://example.com/a, https://example.com/b"
                  className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <p className="mt-1.5 text-xs text-muted">Optional. Separate multiple URLs with commas.</p>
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
                  I confirm this information is <span className="font-medium text-foreground">valid and from a reliable source</span> and includes a reference link where possible.
                </span>
              </label>

              {status === "error" && (
                <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{errorMsg}</p>
              )}

              <button
                type="submit"
                disabled={status === "submitting"}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-70"
              >
                {status === "submitting" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Submitting...
                  </>
                ) : (
                  "Submit for discussion"
                )}
              </button>
              <p className="text-xs text-muted">
                This creates a pending announcement and a discussion thread. It will not be public until approved.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
