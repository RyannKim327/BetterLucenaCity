import {
  ArrowRight,
  Landmark,
  HeartPulse,
  FileText,
  GraduationCap,
  Phone,
  Info,
} from "lucide-react";
import { useLocale } from "@/components/theme/locale-provider";

const serviceCards = [
  {
    key: "barangay",
    descKey: "barangay_desc",
    Icon: Landmark,
  },
  {
    key: "health",
    descKey: "health_desc",
    Icon: HeartPulse,
  },
  {
    key: "civil_registration",
    descKey: "civil_registration_desc",
    Icon: FileText,
  },
  {
    key: "education",
    descKey: "education_desc",
    Icon: GraduationCap,
  },
] as const;

const hotlines = [
  {
    nameKey: "hotline_command_center",
    numberKey: "hotline_command_center_number",
  },
  {
    nameKey: "hotline_fire_station",
    numberKey: "hotline_fire_station_number",
  },
  {
    nameKey: "hotline_police_station",
    numberKey: "hotline_police_station_number",
  },
] as const;

export default function Home() {
  const { t } = useLocale();

  return (
    <>
      {/* Hero */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:items-center md:py-24">
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-primary">
              {t("welcome")}
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              {t("locality")},
              <span className="block text-primary">{t("province")}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted">
              {t("hero_tag")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#services"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary/90"
              >
                {t("explore_services")}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
              <a
                href="#about"
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition hover:border-primary/40 hover:text-primary"
              >
                {t("about")}
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-background p-6">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Phone className="h-4 w-4 text-primary" aria-hidden />
              {t("emergency")}
            </div>
            <ul className="mt-4 divide-y divide-border">
              {hotlines.map((h) => (
                <li
                  key={h.nameKey}
                  className="flex items-start justify-between gap-4 py-3"
                >
                  <span className="text-sm text-muted">{t(h.nameKey)}</span>
                  <span className="shrink-0 text-sm font-medium text-foreground">
                    {t(h.numberKey)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-muted">{t("emergency_note")}</p>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="scroll-mt-20 border-b border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="max-w-2xl">
            <p className="text-sm font-medium uppercase tracking-wide text-primary">
              {t("services")}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {t("primary_services")}
            </h2>
            <p className="mt-3 text-muted">{t("services_intro")}</p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {serviceCards.map((card) => (
              <div
                key={card.key}
                className="group rounded-xl border border-border bg-surface p-5 transition hover:border-primary/40 hover:shadow-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <card.Icon className="h-5 w-5" aria-hidden />
                </div>
                <h3 className="mt-4 text-base font-semibold text-foreground">
                  {t(card.key)}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  {t(card.descKey)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* At a glance */}
      <section id="about" className="scroll-mt-20 bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
            <div>
              <p className="text-sm font-medium uppercase tracking-wide text-primary">
                {t("about")}
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {t("glance")}
              </h2>
              <p className="mt-4 leading-7 text-muted">{t("about_text")}</p>

              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                <div className="flex gap-3">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  <p>{t("disclaimer")}</p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-background p-5">
                <p className="text-sm font-medium text-muted">{t("barangays")}</p>
                <p className="mt-2 text-3xl font-bold text-foreground">33</p>
                <p className="mt-1 text-xs text-muted">
                  {t("source")}: {t("source_psgc")}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background p-5">
                <p className="text-sm font-medium text-muted">{t("population")}</p>
                <p className="mt-2 text-3xl font-bold text-foreground">278,924</p>
                <p className="mt-1 text-xs text-muted">
                  {t("source")}: {t("source_census")}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background p-5 sm:col-span-2">
                <p className="text-sm font-medium text-muted">{t("city_class")}</p>
                <p className="mt-2 text-lg font-semibold text-foreground">
                  {t("city_class_value")}
                </p>
                <p className="mt-1 text-sm text-muted">{t("city_capital")}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
