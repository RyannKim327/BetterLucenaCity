import { useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowLeft, ExternalLink, Scale } from "lucide-react";
import { useLocale } from "@/components/theme/locale-provider";
import { LEGAL_DOC_TYPES, legalDocuments, type LegalDocType } from "@/lib/data/legal-documents";

const typeLabel: Record<string, string> = {
  national_law: "National Law",
  city_ordinance: "City Ordinance",
  city_resolution: "City Resolution",
  executive_order: "Executive Order",
  memorandum: "Memorandum",
};

export default function LegalPage() {
  const { t } = useLocale();
  const [params, setParams] = useSearchParams();
  const active = (params.get("type") as LegalDocType | null) ?? null;

  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const d of legalDocuments) m[d.type] = (m[d.type] ?? 0) + 1;
    return m;
  }, []);

  const filtered = useMemo(() => {
    const list = active ? legalDocuments.filter((d) => d.type === active) : legalDocuments;
    return list.slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  }, [active]);

  function setType(next: LegalDocType | null) {
    if (!next) { setParams({}); return; }
    setParams({ type: next });
  }

  return (
    <div className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <Link to="/transparency" className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden />{t("transparency")}
        </Link>

        <header className="mt-8 max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">Batas at mga Ordinansa</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Laws & City Ordinances</h1>
          <p className="mt-4 text-muted">
            The legal foundations of Lucena City — from its 1961 charter to city-level ordinances, resolutions, executive orders, and memoranda.
          </p>
        </header>

        <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Document type">
          <button type="button" role="tab" aria-selected={active === null} onClick={() => setType(null)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${active === null ? "border-primary bg-primary text-white" : "border-border bg-surface text-muted hover:border-primary/40 hover:text-foreground"}`}>
            {t("all")} ({legalDocuments.length})
          </button>
          {LEGAL_DOC_TYPES.map((type) => (
            <button key={type.id} type="button" role="tab" aria-selected={active === type.id} onClick={() => setType(type.id)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${active === type.id ? "border-primary bg-primary text-white" : "border-border bg-surface text-muted hover:border-primary/40 hover:text-foreground"}`}>
              {type.label} ({counts[type.id] ?? 0})
            </button>
          ))}
        </div>

        <p className="mt-6 text-sm text-muted">{filtered.length} document{filtered.length === 1 ? "" : "s"}</p>

        <ul className="mt-4 grid gap-4">
          {filtered.map((doc) => (
            <li key={doc.id}>
              <article className="rounded-xl border border-border bg-surface p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                    <Scale className="h-3.5 w-3.5" aria-hidden />
                    {typeLabel[doc.type] ?? doc.type}
                  </span>
                  {doc.date && <span className="text-xs text-muted">{new Date(doc.date).toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" })}</span>}
                </div>
                <p className="mt-3 text-xs font-medium uppercase tracking-wider text-muted">{doc.number}</p>
                <h2 className="mt-1 text-lg font-semibold text-foreground">{doc.title}</h2>
                <p className="mt-3 text-sm leading-6 text-muted">{doc.summary}</p>
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <Link to={`/legal/${doc.id}`} className="text-sm font-medium text-primary hover:underline">View details →</Link>
                  {doc.sourceUrl && (
                    <a href={doc.sourceUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-sm text-muted hover:text-primary">
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden />{doc.sourceName ?? t("source")}
                    </a>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
