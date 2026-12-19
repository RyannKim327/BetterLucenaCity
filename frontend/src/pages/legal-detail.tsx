import { Link, useParams } from "react-router";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Card from "@/components/ui/card";
import Markdown from "@/components/ui/markdown";
import { useLocale } from "@/components/theme/locale-provider";
import {
  LEGAL_DOC_TYPES,
  legalDocuments,
} from "@/lib/data/legal-documents";

function formatDate(value: string | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-PH", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function LegalDetailPage() {
  const { id } = useParams();
  const { t } = useLocale();
  const doc = legalDocuments.find((d) => d.id === id);

  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Link
          to="/legal"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("legal")}
        </Link>

        {!doc ? (
          <div className="mt-10">
            <h1 className="text-2xl font-bold text-foreground">{t("not_found")}</h1>
            <p className="mt-2 text-sm text-muted">{t("not_found_text")}</p>
          </div>
        ) : (
          <Card className="mt-4">
            <div className="text-center">
              <span className="text-xs font-medium text-primary">
                {LEGAL_DOC_TYPES.find((type) => type.id === doc.type)?.label}
              </span>
              <h1 className="mt-2 font-serif text-xl font-bold leading-snug text-foreground">
                {doc.title}
              </h1>
              <p className="mt-1 text-sm font-medium text-primary">{doc.number}</p>
              {doc.date && (
                <time dateTime={doc.date} className="mt-1 block text-xs text-muted">
                  {formatDate(doc.date)}
                </time>
              )}
            </div>

            {doc.content ? (
              <div className="mt-6 border-t border-border pt-6">
                <Markdown content={doc.content} />
              </div>
            ) : (
              <p className="mt-6 border-t border-border pt-6 text-sm leading-7 text-muted">
                {doc.summary}
              </p>
            )}

            {doc.sourceUrl && (
              <a
                href={doc.sourceUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                {t("read_full_text")} ({doc.sourceName})
                <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              </a>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
