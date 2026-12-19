import { Link } from "react-router";
import { ArrowLeft, ExternalLink } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import Card from "@/components/ui/card";
import { useLocale } from "@/components/theme/locale-provider";

export default function NationalProjectsPage() {
  const { t } = useLocale();

  return (
    <div className="bg-background">
      <PageHeader
        eyebrow={t("national_projects")}
        title={t("national_projects")}
        description="National government infrastructure projects in Lucena City and their implementation status."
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
          <h2 className="text-lg font-semibold text-foreground">Project locations</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            The interactive project map is powered by the DPWH Infrastructure Transparency
            Portal. Open the live map to see each project&apos;s status, budget, and progress in
            Lucena City.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href="https://projects.dpwh.gov.ph/"
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary/90"
            >
              Open DPWH Transparency Portal
              <ExternalLink className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </Card>

        <p className="mt-4 text-xs leading-relaxed text-muted">
          Source: DPWH Infrastructure Transparency Portal. Not an official government channel.
          Projects without published coordinates are not shown on the live map.
        </p>
      </section>
    </div>
  );
}
