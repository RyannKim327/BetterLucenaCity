import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import Card from "@/components/ui/card";
import { useLocale } from "@/components/theme/locale-provider";

const sections = [
  {
    titleKey: "home",
    links: [
      { to: "/", key: "home" },
      { to: "/about", key: "about" },
      { to: "/services", key: "services" },
      { to: "/history", key: "history" },
      { to: "/barangays", key: "barangays" },
      { to: "/contributors", key: "contributors" },
    ],
  },
  {
    titleKey: "transparency",
    links: [
      { to: "/transparency", key: "transparency" },
      { to: "/transparency/local-budget", key: "budget_and_spending" },
      { to: "/transparency/national-projects", key: "national_projects" },
      { to: "/procurement", key: "procurement" },
      { to: "/legal", key: "legal" },
      { to: "/legal/fdp", key: "full_disclosure_policy" },
    ],
  },
  {
    titleKey: "services",
    links: [
      { to: "/announcements", key: "announcements" },
      { to: "/fares", key: "fares" },
      { to: "/emergency/hotlines", key: "emergency_hotlines" },
      { to: "/emergency/planning", key: "disaster_preparedness" },
      { to: "/report", key: "report" },
      { to: "/privacy", key: "privacy" },
    ],
  },
];

export default function SitemapPage() {
  const { t } = useLocale();
  return (
    <div className="bg-background">
      <PageHeader
        eyebrow={t("brand")}
        title={t("sitemap")}
        description="Every public page of the Better Lucena portal."
      />
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("home")}
        </Link>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {sections.map((section) => (
            <Card key={section.titleKey}>
              <h2 className="text-base font-semibold text-foreground">
                {t(section.titleKey)}
              </h2>
              <ul className="mt-3 space-y-2">
                {section.links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-sm text-muted transition hover:text-primary"
                    >
                      {t(link.key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
