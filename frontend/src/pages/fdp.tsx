import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import Card from "@/components/ui/card";
import { useLocale } from "@/components/theme/locale-provider";
import { fdpSections } from "@/lib/data/legal-documents";

export default function FdpPage() {
  const { t } = useLocale();
  return (
    <div className="bg-background">
      <PageHeader
        eyebrow={t("transparency")}
        title={t("full_disclosure_policy")}
        description="DILG-mandated disclosure documents posted for public viewing."
      />
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Link
          to="/transparency"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("transparency")}
        </Link>

        <div className="mt-6 space-y-4">
          {fdpSections.map((section) => (
            <Card key={section.title}>
              <h2 className="text-base font-semibold text-foreground">{section.title}</h2>
              <p className="mt-2 text-sm leading-7 text-muted">{section.body}</p>
            </Card>
          ))}
        </div>

        <p className="mt-6 text-xs leading-relaxed text-muted">
          This is a community-run summary. For the authoritative policy text, consult DILG
          Memorandum Circular 2010-83 and the Local Government Code of 1991.
        </p>
      </section>
    </div>
  );
}
