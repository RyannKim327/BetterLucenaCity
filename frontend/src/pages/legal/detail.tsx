import { Link, useParams } from "react-router";
import { ArrowLeft, ExternalLink, Scale } from "lucide-react";
import { useLocale } from "@/components/theme/locale-provider";
import { legalDocuments } from "@/lib/data/legal-documents";

const typeLabel: Record<string, string> = {
  national_law: "National Law",
  city_ordinance: "City Ordinance",
  city_resolution: "City Resolution",
  executive_order: "Executive Order",
  memorandum: "Memorandum",
};

export default function LegalDetailPage() {
  const { id } = useParams();
  const { t } = useLocale();
  const doc = legalDocuments.find((d) => d.id === id);

  if (!doc) {
    return (
      <div className="bg-background">
        <div className="mx-auto max-w-3xl px-4 py-16">
          <Link to="/legal" className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden />Back to legal documents
          </Link>
          <div className="mt-10 rounded-xl border border-border bg-surface p-8">
            <h1 className="text-2xl font-bold text-foreground">Document not found</h1>
            <p className="mt-2 text-muted">This document is not in the local collection.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background">
      <div className="mx-auto max-w-3xl px-4 py-16">
        <Link to="/legal" className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden />Back to legal documents
        </Link>

        <article className="mt-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
              <Scale className="h-3.5 w-3.5" aria-hidden />{typeLabel[doc.type] ?? doc.type}
            </span>
            {doc.date && (
              <span className="text-xs text-muted">
                {new Date(doc.date).toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" })}
              </span>
            )}
          </div>

          <p className="mt-4 text-sm font-medium uppercase tracking-wider text-muted">{doc.number}</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{doc.title}</h1>

          <div className="mt-8 rounded-xl border border-border bg-surface p-6 sm:p-8">
            <p className="text-sm leading-7 text-foreground/90 sm:text-base">{doc.summary}</p>
            {doc.content && (
              <div className="mt-6 whitespace-pre-wrap border-t border-border pt-6 text-sm leading-7 text-foreground/90">
                {doc.content}
              </div>
            )}
            {doc.sourceUrl && (
              <div className="mt-8 border-t border-border pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">{t("source")}</p>
                <a href={doc.sourceUrl} target="_blank" rel="noreferrer noopener" className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
                  <ExternalLink className="h-4 w-4" aria-hidden />
                  {doc.sourceName ?? doc.sourceUrl}
                </a>
              </div>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
