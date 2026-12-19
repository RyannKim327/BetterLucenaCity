import { useState } from "react";
import { Link, Navigate } from "react-router";
import { ArrowLeft, Loader2, MapPin } from "lucide-react";
import { api, isLoggedIn } from "@/lib/api";
import { useLocale } from "@/components/theme/locale-provider";

export default function ContributeEvacuationPage() {
  const { t } = useLocale();
  const loggedIn = isLoggedIn();
  const [status, setStatus] = useState<"idle"|"submitting"|"success"|"error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [name, setName] = useState(""); const [barangay, setBarangay] = useState("");
  const [latitude, setLatitude] = useState(""); const [longitude, setLongitude] = useState("");
  const [dataSource, setDataSource] = useState(""); const [consent, setConsent] = useState(false);
  if (!loggedIn) return <Navigate to="/contributors" replace />;
  const input = "mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErrorMsg("");
    if (!name.trim() || !barangay.trim() || !latitude.trim() || !longitude.trim()) { setStatus("error"); setErrorMsg("Name, barangay, latitude, and longitude are required."); return; }
    const lat = Number(latitude), lng = Number(longitude);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) { setStatus("error"); setErrorMsg("Provide valid latitude (-90 to 90) and longitude (-180 to 180)."); return; }
    const urls = dataSource.split(",").map(s=>s.trim()).filter(Boolean);
    const bad = urls.find(u=>!/^https?:\/\/.+/i.test(u)); if (bad) { setStatus("error"); setErrorMsg(`Invalid URL: ${bad}`); return; }
    if (!consent) { setStatus("error"); setErrorMsg("Please confirm the validity checkbox."); return; }
    setStatus("submitting");
    try {
      await api.post("/api/contribute/evacuation", { name: name.trim(), barangay: barangay.trim(), latitude: lat, longitude: lng, data_source: urls });
      setStatus("success");
    } catch (err: unknown) {
      setStatus("error"); setErrorMsg((err as { response?: { data?: { error?: string } } })?.response?.data?.error || (err instanceof Error ? err.message : "Failed to submit."));
    }
  }
  return (
    <div className="bg-background"><div className="mx-auto max-w-3xl px-4 py-16">
      <Link to="/contribute" className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-primary"><ArrowLeft className="h-4 w-4" aria-hidden />{t("home")==="Home"?"Back to contribute":t("home")}</Link>
      <header className="mt-8"><p className="text-sm font-medium uppercase tracking-wide text-primary">Community contribution</p><h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">Evacuation center locator</h1><p className="mt-4 text-muted">Submit a verified evacuation center location. It stays <span className="font-medium text-foreground">hidden until approved in discussion</span>.</p></header>
      <div className="mt-8 rounded-xl border border-border bg-surface p-6">
        <div className="flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" aria-hidden /><h2 className="text-base font-semibold text-foreground">Location details</h2></div>
        {status === "success" ? (
          <div className="mt-6 rounded-lg border border-primary/20 bg-primary/5 p-4"><p className="font-medium text-foreground">Submitted for validation</p><p className="mt-1 text-sm text-muted">Saved as pending and a discussion thread was created. It will be public only after approval.</p><div className="mt-4 flex gap-3"><button type="button" onClick={()=>setStatus("idle")} className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-white">Submit another</button><Link to="/contribute" className="inline-flex h-10 items-center rounded-lg border border-border px-4 text-sm font-medium text-foreground">Back</Link></div></div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2"><div><label className="block text-sm font-medium text-foreground">Evacuation center name <span className="text-red-500">*</span></label><input value={name} onChange={e=>setName(e.target.value)} required className={input} placeholder="e.g., Lucena City Evacuation Center" /></div><div><label className="block text-sm font-medium text-foreground">Barangay / Location <span className="text-red-500">*</span></label><input value={barangay} onChange={e=>setBarangay(e.target.value)} required className={input} placeholder="e.g., Brgy. 10" /></div></div>
            <div className="grid gap-4 sm:grid-cols-2"><div><label className="block text-sm font-medium text-foreground">Latitude <span className="text-red-500">*</span></label><input value={latitude} onChange={e=>setLatitude(e.target.value)} required inputMode="decimal" className={input} placeholder="e.g., 13.9444" /></div><div><label className="block text-sm font-medium text-foreground">Longitude <span className="text-red-500">*</span></label><input value={longitude} onChange={e=>setLongitude(e.target.value)} required inputMode="decimal" className={input} placeholder="e.g., 121.6236" /></div></div>
            <p className="text-xs text-muted">Get coordinates from Google Maps or another reliable map source and include the map link below.</p>
            <div><label className="block text-sm font-medium text-foreground">Reference / map links</label><input value={dataSource} onChange={e=>setDataSource(e.target.value)} className={input} placeholder="https://maps.google.com/... , https://..." /><p className="mt-1.5 text-xs text-muted">Optional but recommended for validation.</p></div>
            <label className="flex items-start gap-3 rounded-lg border border-border bg-background px-3 py-3 text-sm text-muted"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} required className="mt-0.5 h-4 w-4 rounded border-border" /><span>I confirm the location and details are accurate from a reliable source.</span></label>
            {status==="error" && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{errorMsg}</p>}
            <button type="submit" disabled={status==="submitting"} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-medium text-white hover:opacity-90 disabled:opacity-70">{status==="submitting"?<><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Submitting...</>:"Submit for discussion"}</button>
            <p className="text-xs text-muted">Pending until approved in discussion.</p>
          </form>
        )}
      </div>
    </div></div>
  );
}
