import { Link } from "react-router";
import { ArrowLeft, ExternalLink } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import Card from "@/components/ui/card";
import { useLocale } from "@/components/theme/locale-provider";

export default function ProcurementPage() {
  const { t } = useLocale();
  return (
    <div className="bg-background">
      <PageHeader
        eyebrow={t("transparency")}
        title={t("procurement")}
        description={t("procurement_intro")}
      />
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Link
          to="/transparency"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("transparency")}
        </Link>

        <Card className="mt-6">
          <h2 className="text-lg font-semibold text-foreground">Public bidding notices</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Bidding notices, awarded contracts, and supplier information for Lucena City are
            published through the Philippine Government Electronic Procurement System (PhilGEPS)
            and the city government. Use the official portal below for authoritative records.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href="https://www.philgeps.gov.ph/"
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary/90"
            >
              Open PhilGEPS
              <ExternalLink className="h-4 w-4" aria-hidden />
            </a>
            <Link
              to="/transparency"
              className="inline-flex rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground transition hover:border-primary/40 hover:text-primary"
            >
              {t("transparency")}
            </Link>
          </div>
        </Card>
      </section>
    </div>
  );
}
