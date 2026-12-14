import { ArrowRight, FileText, GraduationCap, HeartPulse, Landmark } from "lucide-react";
import { Link } from "react-router";
import { useLocale } from "../theme/locale-provider";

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

export default function Services() {
  const { t } = useLocale();
  return (
    <section
      id="services"
      className="scroll-mt-20 border-b border-border bg-surface"
    >
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">
            {t("services")}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t("primary_services")}
          </h2>
          <p className="mt-3 text-muted">{t("services_intro")}</p>
          <Link
            to="/services"
            className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary transition hover:underline"
          >
            {t("view_all")}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {serviceCards.map((card) => (
            <div
              key={card.key}
              className="group rounded-xl border border-border bg-background p-5 transition hover:border-primary/40 hover:shadow-sm"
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
  );
}
