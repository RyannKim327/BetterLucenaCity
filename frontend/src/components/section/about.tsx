import { ArrowRight, Info } from "lucide-react";
import { Link } from "react-router";
import { useLocale } from "../theme/locale-provider";

export default function About() {
  const { t } = useLocale();
  return (
    <section id="about" className="scroll-mt-20 bg-background">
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

            <Link
              to="/about"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary transition hover:underline"
            >
              {t("view_all")}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>

            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              <div className="flex gap-3">
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <p>{t("disclaimer")}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface p-5">
              <p className="text-sm font-medium text-muted">{t("barangays")}</p>
              <p className="mt-2 text-3xl font-bold text-foreground">33</p>
              <p className="mt-1 text-xs text-muted">
                {t("source")}: {t("source_psgc")}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-5">
              <p className="text-sm font-medium text-muted">
                {t("population")}
              </p>
              <p className="mt-2 text-3xl font-bold text-foreground">278,924</p>
              <p className="mt-1 text-xs text-muted">
                {t("source")}: {t("source_census")}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-5 sm:col-span-2">
              <p className="text-sm font-medium text-muted">
                {t("city_class")}
              </p>
              <p className="mt-2 text-lg font-semibold text-foreground">
                {t("city_class_value")}
              </p>
              <p className="mt-1 text-sm text-muted">{t("city_capital")}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
