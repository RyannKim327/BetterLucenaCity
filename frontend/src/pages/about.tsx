import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import { useLocale } from "@/components/theme/locale-provider";

import Branding from "@/assets/better-lucena-city-branding.png";

export default function AboutPage() {
  const { t } = useLocale();

  return (
    <div className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("home")}
        </Link>

        <header className="mt-8 max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">
            {t("about")}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {t("glance")}
          </h1>
          <p className="mt-4 leading-7 text-muted">{t("about_text")}</p>
        </header>

        {/* TODO: Replace this template with the full About page content. */}
        <section className="mt-12 grid gap-4 sm:grid-cols-2">
          <img
            className="rounded-xl border border-border overflow-hidden col-span-2"
            src={Branding}
          />

          <div className="rounded-xl border border-border bg-surface p-6">
            <h2 className="text-lg font-semibold text-foreground">
              Better Lucena City
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              {t("betterlucena")}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-6">
            <h2 className="text-lg font-semibold text-foreground">
              {t("why_we_do_this")}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              {t("why_we_do_this_goal")}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-6">
            <h2 className="text-lg font-semibold text-foreground">
              {t("publish")}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              {t("publish_content")}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-6">
            <h2 className="text-lg font-semibold text-foreground">
              {t("non_partisan")}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              {t("non_partisan_content")}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
