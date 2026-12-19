import { useMemo, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, ExternalLink } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import Card from "@/components/ui/card";
import { useLocale } from "@/components/theme/locale-provider";
import {
  LEGAL_DOC_TYPES,
  legalDisclaimer,
  legalDocuments,
} from "@/lib/data/legal-documents";

function formatDate(value: string | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" });
}

export default function LegalPage() {
  const { t } = useLocale();
  const [active, setActive] = useState<string | null>(null);

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const doc of legalDocuments) map[doc.type] = (map[doc.type] ?? 0) + 1;
    return map;
  }, []);

  const filtered = useMemo(
    () => (active ? legalDocuments.filter((d) => d.type === active) : legalDocuments),
    [active],
  );

  const labelOf = (id: string) =>
    LEGAL_DOC_TYPES.find((type) => type.id === id)?.label ?? id;

  return (
    <div className="bg-background">
      <PageHeader
        eyebrow={t("legal")}
        title={t("laws_ordinances")}
        description={t("laws_intro")}
      />
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Link
          to="/transparency"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("transparency")}
        </Link>

        <div className="mt-6 flex flex-wrap gap-2" role="navigation" aria-label={t("legal")}>
          <button
            type="button"
            onClick={() => setActive(null)}
            className={`inline-flex h-9 items-center rounded-full border px-4 text-sm transition ${
              active === null
                ? "border-primary bg-primary font-medium text-white"
                : "border-border text-muted hover:bg-surface"
            }`}
          >
            {t("all")} ({legalDocuments.length})
          </button>
          {LEGAL_DOC_TYPES.map((type) => (
            <button
              key={type.id}
              type="button"
              onClick={() => setActive(type.id)}
              className={`inline-flex h-9 items-center rounded-full border px-4 text-sm transition ${
                active === type.id
                  ? "border-primary bg-primary font-medium text-white"
                  : "border-border text-muted hover:bg-surface"
              }`}
            >
              {type.label} ({counts[type.id] ?? 0})
            </button>
          ))}
        </div>

        <div className="mt-8 space-y-4">
          {filtered.map((doc) => (
            <Card key={doc.id}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  {labelOf(doc.type)}
                </span>
                <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  {t("verified")}
                </span>
                {doc.date && (
                  <time dateTime={doc.date} className="text-xs text-muted">
                    {formatDate(doc.date)}
                  </time>
                )}
              </div>
              <h2 className="mt-3 text-lg font-semibold leading-snug text-foreground">
                {doc.title}
              </h2>
              <p className="mt-0.5 text-sm font-medium text-primary">{doc.number}</p>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{doc.summary}</p>
              <div className="mt-3 flex flex-wrap gap-4">
                <Link
                  to={`/legal/${doc.id}`}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  {t("read_full_text")} →
                </Link>
                {doc.sourceUrl && (
                  <a
                    href={doc.sourceUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                  >
                    {t("source")} ({doc.sourceName}) <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                  </a>
                )}
              </div>
            </Card>
          ))}
        </div>

        <p className="mt-8 max-w-3xl rounded-xl bg-surface p-4 text-xs leading-relaxed text-muted">
          {legalDisclaimer}
        </p>
      </section>
    </div>
  );
}
