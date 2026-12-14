import Sun from "@/assets/sun.png";
import { useLocale } from "../theme/locale-provider";
import { ArrowRight, Phone } from "lucide-react";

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

export default function Hero() {
  const { t } = useLocale();
  return (
    <section className="relative overflow-hidden border-b border-border bg-surface ">
      <div className="pointer-events-none absolute -bottom-50 -right-50 opacity-20 dark:opacity-10">
        <img
          src={Sun}
          alt=""
          aria-hidden
          width={600}
          height={600}
          className="animate-[spin_50s_linear_infinite] select-none"
        />
      </div>
      <div className="relative z-10 mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:items-center md:py-24">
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

        <div className="rounded-2xl border border-border bg-background/75 p-6">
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
  );
}
