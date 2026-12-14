import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import { useLocale } from "@/components/theme/locale-provider";

export default function ServicesPage() {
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
            {t("services")}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {t("primary_services")}
          </h1>
          <p className="mt-4 text-muted">{t("services_intro")}</p>
        </header>

        {/* TODO: Replace this template with the full Services page content. */}
        <section className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="rounded-xl border border-border bg-surface p-6"
            >
              <h2 className="text-lg font-semibold text-foreground">
                Service {item}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Add a description and link to the service guide here.
              </p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
