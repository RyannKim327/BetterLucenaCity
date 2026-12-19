import { Link } from "react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLocale } from "@/components/theme/locale-provider";

const areas = [
  {
    title: "Budget & Spending",
    description: "National budget appropriations and proposed projects selected for Lucena City.",
    status: "View information",
    to: "/transparency/local-budget",
  },
  {
    title: "National Projects",
    description: "National government infrastructure projects in Lucena City, with status, budget, and progress.",
    status: "View projects",
    to: "/transparency/national-projects",
  },
  {
    title: "Procurement",
    description: "Public bidding notices, awarded contracts, and supplier information.",
    status: "View biddings",
    to: "/transparency/procurement",
  },
  {
    title: "Ordinances & Resolutions",
    description: "Enacted ordinances and resolutions from the Sangguniang Panlungsod, plus national laws that shaped Lucena City.",
    status: "View collection",
    to: "/legal",
  },
  {
    title: "Full Disclosure Policy",
    description: "DILG-mandated disclosure documents posted for public viewing.",
    status: "Read the policy",
    to: "/legal/fdp",
  },
];

export default function TransparencyPage() {
  const { t } = useLocale();
  return (
    <div className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden />{t("home")}
        </Link>

        <header className="mt-8 max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">Transparency</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Open Books, Open Government</h1>
          <p className="mt-4 text-muted">Public funds belong to the people. Track how Lucena City budgets, spends, and decides.</p>
        </header>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {areas.map((area) => (
            <li key={area.title}>
              <Link
                to={area.to}
                className="group flex h-full flex-col rounded-xl border border-border bg-surface p-5 transition hover:border-primary/40 hover:shadow-sm"
              >
                <span className="inline-flex w-fit items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  {area.status}
                </span>
                <h2 className="mt-3 text-base font-semibold text-foreground">{area.title}</h2>
                <p className="mt-2 text-sm leading-6 text-muted">{area.description}</p>
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-primary">
                  Open <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
