import { useMemo, useState } from "react";
import { Link } from "react-router";
import {
  ArrowLeft,
  Briefcase,
  ChevronDown,
  FileText,
  GraduationCap,
  HeartPulse,
  Landmark,
  type LucideIcon,
} from "lucide-react";
import { useLocale } from "@/components/theme/locale-provider";
import { services } from "@/lib/data/services";

type Category = "all" | "barangay" | "health" | "business" | "civil-registration" | "education";

type Service = (typeof services)[number];

const CATEGORY_ORDER: Exclude<Category, "all">[] = [
  "barangay",
  "health",
  "business",
  "civil-registration",
  "education",
];

const CATEGORY_META: Record<
  Category,
  { labelKey: string; Icon: LucideIcon }
> = {
  all: { labelKey: "all", Icon: FileText },
  barangay: { labelKey: "barangay", Icon: Landmark },
  health: { labelKey: "health", Icon: HeartPulse },
  business: { labelKey: "business", Icon: Briefcase },
  "civil-registration": { labelKey: "civil_registration", Icon: FileText },
  education: { labelKey: "education", Icon: GraduationCap },
};

function categoryLabelKey(category: string): string {
  if (category === "civil-registration") return "civil_registration";
  return category;
}

export default function ServicesPage() {
  const { t } = useLocale();
  const [active, setActive] = useState<Category>("all");
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  const categories = useMemo(() => {
    const present = new Set(services.map((s) => s.category));
    const ordered = CATEGORY_ORDER.filter((c) => present.has(c));
    return ["all", ...ordered] as Category[];
  }, []);

  const filtered = useMemo(() => {
    if (active === "all") return services as Service[];
    return (services as Service[]).filter((s) => s.category === active);
  }, [active]);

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

        <div
          className="mt-10 flex flex-wrap gap-2"
          role="tablist"
          aria-label={t("services")}
        >
          {categories.map((cat) => {
            const meta = CATEGORY_META[cat];
            const Icon = meta.Icon;
            const isActive = active === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActive(cat);
                  setOpenSlug(null);
                }}
                className={[
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition",
                  isActive
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-surface text-muted hover:border-primary/40 hover:text-foreground",
                ].join(" ")}
              >
                <Icon className="h-4 w-4" aria-hidden />
                {t(meta.labelKey)}
              </button>
            );
          })}
        </div>

        <p className="mt-6 text-sm text-muted">
          {filtered.length} {filtered.length === 1 ? t("service_singular") : t("service_plural")}
        </p>

        <section className="mt-4 grid gap-4">
          {filtered.map((service) => {
            const isOpen = openSlug === service.slug;
            const meta = CATEGORY_META[service.category as Category] ?? CATEGORY_META.all;
            const Icon = meta.Icon;
            const hasProcess = Array.isArray(service.process) && service.process.length > 0;
            return (
              <article
                key={service.slug}
                className="rounded-xl border border-border bg-surface p-5 sm:p-6"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                        <Icon className="h-3.5 w-3.5" aria-hidden />
                        {t(categoryLabelKey(service.category))}
                      </span>
                      <span className="text-xs text-muted">{service.office}</span>
                    </div>
                    <h2 className="mt-3 text-lg font-semibold text-foreground">
                      {service.name}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-muted">
                      {service.description}
                    </p>
                  </div>
                  {hasProcess && (
                    <button
                      type="button"
                      onClick={() => setOpenSlug(isOpen ? null : service.slug)}
                      aria-expanded={isOpen}
                      aria-controls={`service-${service.slug}`}
                      className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition hover:border-primary/40 hover:text-primary"
                    >
                      {isOpen ? t("hide_steps") : t("view_steps")}
                      <ChevronDown
                        className={[
                          "h-4 w-4 transition-transform",
                          isOpen ? "rotate-180" : "",
                        ].join(" ")}
                        aria-hidden
                      />
                    </button>
                  )}
                </div>

                {hasProcess && isOpen && (
                  <div
                    id={`service-${service.slug}`}
                    className="mt-5 border-t border-border pt-5"
                  >
                    <ol className="space-y-4">
                      {service.process.map((step, index) => (
                        <li key={`${service.slug}-${index}`} className="flex gap-4">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                            {index + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-foreground">{step.name}</p>
                            {"timeEstimation" in step && step.timeEstimation && (
                              <p className="mt-1 text-xs text-muted">
                                <span className="font-medium">{t("time_label")}:</span> {step.timeEstimation}
                              </p>
                            )}
                            {"amount" in step && step.amount && (
                              <p className="mt-1 text-xs text-muted">
                                <span className="font-medium">{t("amount_label")}:</span> {step.amount}
                              </p>
                            )}
                            {"details" in step && Array.isArray(step.details) && step.details.length > 0 && (
                              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-muted">
                                {step.details.map((detail, i) => (
                                  <li key={i}>{detail}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>
                    {"source" in service && service.source && (
                      <p className="mt-5 text-xs text-muted">
                        {t("source")}:{" "}
                        <a
                          href={service.source}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="text-primary underline underline-offset-2"
                        >
                          {service.source}
                        </a>
                      </p>
                    )}
                  </div>
                )}

                {!hasProcess && "source" in service && service.source && (
                  <p className="mt-4 text-xs text-muted">
                    {t("source")}:{" "}
                    <a
                      href={service.source}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="text-primary underline underline-offset-2"
                    >
                      {service.source}
                    </a>
                  </p>
                )}
              </article>
            );
          })}
        </section>
      </div>
    </div>
  );
}
