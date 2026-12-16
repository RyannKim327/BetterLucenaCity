import { Link } from "react-router";
import { ArrowLeft, Phone } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import Card from "@/components/ui/card";
import { useLocale } from "@/components/theme/locale-provider";
import { hotlines } from "@/lib/data/emergency";

export default function HotlinesPage() {
  const { t } = useLocale();
  const primary = hotlines.filter((h) => h.head);
  const others = hotlines.filter((h) => !h.head);

  const list = (items: typeof hotlines) => (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((h) => (
        <Card key={h.name}>
          <div className="flex items-center gap-2 text-foreground">
            <Phone className="h-4 w-4 text-primary" aria-hidden />
            <h2 className="font-semibold">{h.name}</h2>
          </div>
          <ul className="mt-2 space-y-1">
            {h.dial.map((number) => (
              <li key={number}>
                <a
                  href={`tel:${number.replace(/[^\d+]/g, "")}`}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  {number}
                </a>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="bg-background">
      <PageHeader
        eyebrow={t("emergency")}
        title={t("emergency_hotlines")}
        description={t("emergency_note")}
      />
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("home")}
        </Link>

        <h2 className="mt-8 text-lg font-semibold text-foreground">Priority hotlines</h2>
        <div className="mt-3">{list(primary)}</div>

        <h2 className="mt-10 text-lg font-semibold text-foreground">Other hotlines</h2>
        <div className="mt-3">{list(others)}</div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/emergency/planning"
            className="inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary/90"
          >
            {t("disaster_preparedness")}
          </Link>
        </div>
      </section>
    </div>
  );
}
