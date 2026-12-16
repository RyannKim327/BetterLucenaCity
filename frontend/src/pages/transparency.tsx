import { Link } from "react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import Card from "@/components/ui/card";
import { useLocale } from "@/components/theme/locale-provider";

export default function TransparencyPage() {
  const { t } = useLocale();

  const areas = [
    {
      title: t("budget_and_spending"),
      description:
        "Annual budget allocations, appropriations, and summaries of city expenditures.",
      status: t("view_all"),
      to: "/transparency/local-budget",
    },
    {
      title: t("national_budget"),
      description:
        "How the national appropriations fund programs reaching Lucena City, powered by the BetterGov.ph Budget Data API.",
      status: t("view_all"),
      to: "/transparency/local-budget#national-budget",
    },
    {
      title: t("national_projects"),
      description:
        "National government infrastructure projects in Lucena City, with implementation status and budget.",
      status: t("view_all"),
      to: "/transparency/national-projects",
    },
    {
      title: t("procurement"),
      description: t("procurement_intro"),
      status: t("view_all"),
      to: "/procurement",
    },
    {
      title: t("laws_ordinances"),
      description:
        "Enacted ordinances and resolutions from the Sangguniang Panlungsod, plus the national laws that shaped Lucena City.",
      status: t("view_all"),
      to: "/legal",
    },
    {
      title: t("full_disclosure_policy"),
      description: "DILG-mandated disclosure documents posted for public viewing.",
      status: t("view_all"),
      to: "/legal/fdp",
    },
  ];

  return (
    <div className="bg-background">
      <PageHeader
        eyebrow={t("transparency")}
        title={t("open_books")}
        description={t("transparency_intro")}
      />
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("home")}
        </Link>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {areas.map((area) => (
            <Card key={area.title}>
              <Link
                to={area.to}
                className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
              >
                {area.status} <ArrowRight className="h-3 w-3" aria-hidden />
              </Link>
              <h2 className="mt-3 text-base font-semibold text-foreground">{area.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{area.description}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
