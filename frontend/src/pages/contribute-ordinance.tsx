import { useState } from "react";
import { Link, Navigate } from "react-router";
import { ArrowLeft, Loader2, Scale } from "lucide-react";
import { api, isLoggedIn } from "@/lib/api";
import { useLocale } from "@/components/theme/locale-provider";

const TYPES = [
  { id: "national_law", label: "National Law" },
  { id: "city_ordinance", label: "City Ordinance" },
  { id: "city_resolution", label: "City Resolution" },
  { id: "executive_order", label: "Executive Order" },
  { id: "memorandum", label: "Memorandum" },
];

export default function ContributeOrdinancePage() {
  const { t } = useLocale();
  const loggedIn = isLoggedIn();
  const [status, setStatus] = useState<"idle"|"submitting"|"success"|"error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [title, setTitle] = useState(""); const [type, setType] = useState("");
  const [reference, setReference] = useState(""); const [date, setDate] = useState("");
  const [sourceName, setSourceName] = useState(""); const [summary, setSummary] = useState("");
  const [content, setContent] = useState(""); const [sourceUrl, setSourceUrl] = useState("");
  const [dataSource, setDataSource] = useState(""); const [consent, setConsent] = useState(false);
  if (!loggedIn) return <Navigate to="/contributors" replace />;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErrorMsg("");
    const urls = [sourceUrl, ...dataSource.split(",")].map(s=>s.trim()).filter(Boolean);
    if (!title.trim() || !type || !summary.trim()) { setStatus("error"); setErrorMsg("Title, type, and summary are required."); return; }
    const bad = urls.find((u) => !/^https?:\/\/.+/i.test(u)); if (bad) { setStatus("error"); setErrorMsg(`Invalid URL: ${bad}`); return; }
    if (!consent) { setStatus("error"); setErrorMsg("Please confirm the source/validity checkbox."); return; }
    setStatus("submitting");
    try {
      await api.post("/api/contribute/legals", { title: title.trim(), ordinance_type: type, reference: reference.trim()||null, summary: summary.trim(), content: content.trim(), proclamation_date: date || null, source_url: urls[0] || null, source_name: sourceName.trim()||null, data_source: urls });
      setStatus("success");
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || (err instanceof Error ? err.message : "Failed to submit.");
      setStatus("error"); setErrorMsg(msg);
    }
  }

  const input = "mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
  return (
    <div className="bg-background"><div className="mx-auto max-w-3xl px-4 py-16">
      <Link to="/contribute" className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"><ArrowLeft className="h-4 w-4" aria-hidden />{t("home")==="Home"?"Back to contribute":t("home")}</Link>
      <header className="mt-8">
        <p className="text-sm font-medium uppercase tracking-wide text-primary">Community contribution</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Submit ordinance / legal document</h1>
        <p className="mt-4 text-muted">Submit an ordinance, resolution, executive order, or memorandum with references. It stays <span className="font-medium text-foreground">hidden until approved in discussion</span>.</p>
      </header>
      <div className="mt-8 rounded-xl border border-border bg-surface p-6">
        <div className="flex items-center gap-2"><Scale className="h-5 w-5 text-primary" aria-hidden /><h2 className="text-base font-semibold text-foreground">Document details</h2></div>
        {status === "success" ? (
          <div className="mt-6 rounded-lg border border-primary/20 bg-primary/5 p-4">
            <p className="font-medium text-foreground">Submitted for validation</p>
            <p className="mt-1 text-sm text-muted">Saved as pending and a discussion thread was created. It will be public only after approval.</p>
            <div className="mt-4 flex gap-3"><button type="button" onClick={()=>setStatus("idle")} className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-white">Submit another</button><Link to="/contribute" className="inline-flex h-10 items-center rounded-lg border border-border px-4 text-sm font-medium text-foreground">Back</Link></div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div><label className="block text-sm font-medium text-foreground">Title <span className="text-red-500">*</span></label><input value={title} onChange={e=>setTitle(e.target.value)} required className={input} placeholder="e.g., An Ordinance Authorizing..." /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="block text-sm font-medium text-foreground">Document type <span className="text-red-500">*</span></label><select value={type} onChange={e=>setType(e.target.value)} required className={input}><option value="">Select type</option>{TYPES.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}</select></div>
              <div><label className="block text-sm font-medium text-foreground">Proclamation / effectivity date</label><input type="date" value={date} onChange={e=>setDate(e.target.value)} className={input} /></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="block text-sm font-medium text-foreground">Reference number</label><input value={reference} onChange={e=>setReference(e.target.value)} className={input} placeholder="e.g., Ordinance No. 2915" /></div>
              <div><label className="block text-sm font-medium text-foreground">Source name</label><input value={sourceName} onChange={e=>setSourceName(e.target.value)} className={input} placeholder="e.g., Sangguniang Panlungsod" /></div>
            </div>
            <div><label className="block text-sm font-medium text-foreground">Summary <span className="text-red-500">*</span></label><textarea value={summary} onChange={e=>setSummary(e.target.value)} required rows={3} className={input} placeholder="Brief summary and key provisions." /></div>
            <div><label className="block text-sm font-medium text-foreground">Full content / details</label><textarea value={content} onChange={e=>setContent(e.target.value)} rows={7} className={input} placeholder="Full text or detailed notes (optional)." /></div>
            <div><label className="block text-sm font-medium text-foreground">Source URL</label><input type="url" value={sourceUrl} onChange={e=>setSourceUrl(e.target.value)} className={input} placeholder="https://..." /></div>
            <div><label className="block text-sm font-medium text-foreground">Additional reference links</label><input value={dataSource} onChange={e=>setDataSource(e.target.value)} className={input} placeholder="https://a.com, https://b.com" /><p className="mt-1.5 text-xs text-muted">Optional. Separate multiple URLs with commas.</p></div>
            <label className="flex items-start gap-3 rounded-lg border border-border bg-background px-3 py-3 text-sm text-muted"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} required className="mt-0.5 h-4 w-4 rounded border-border" /><span>I confirm this is <span className="font-medium text-foreground">valid and from a reliable source</span> with reference details for validation.</span></label>
            {status==="error" && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{errorMsg}</p>}
            <button type="submit" disabled={status==="submitting"} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-medium text-white hover:opacity-90 disabled:opacity-70">{status==="submitting"?<><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Submitting...</>:"Submit for discussion"}</button>
            <p className="text-xs text-muted">Pending until approved in discussion.</p>
          </form>
        )}
      </div>
    </div></div>
  );
}
