import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import Card from "@/components/ui/card";
import { useLocale } from "@/components/theme/locale-provider";
import { formatPeso, getNationalBudget, type NationalBudget } from "@/lib/data/budget";

export default function LocalBudgetPage() {
  const { t } = useLocale();
  const [data, setData] = useState<NationalBudget | null | undefined>(undefined);
  const [national, setNational] = useState<NationalBudget | null>(null);

  useEffect(() => {
    let mounted = true;
    getNationalBudget()
      .then((res) => {
        if (!mounted) return;
        setData(res);
        setNational(res);
      })
      .catch(() => {
        if (mounted) setData(null);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const unavailable = (
    <p className="mt-6 text-sm text-muted">{t("budget_data_unavailable")}</p>
  );

  return (
    <div className="bg-background">
      <PageHeader
        eyebrow={t("budget_and_spending")}
        title={t("budget_and_spending")}
        description="National appropriations and programs selected for Lucena City, Quezon — from the enacted GAA and the BetterGov.ph PH Budget Data API."
      />
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Link
          to="/transparency"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("transparency")}
        </Link>

        {data === undefined && (
          <p className="mt-6 text-sm text-muted">{t("loading")}</p>
        )}
        {data === null && unavailable}

        {national && (
          <div id="national-budget" className="mt-10 scroll-mt-20">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              {t("national_budget")}
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
              Enacted General Appropriations Act and the national programs that fund Lucena City —
              live from the BetterGov.ph PH Budget Data API. Figures are in exact pesos.
            </p>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <Card>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">
                  National appropriations by fiscal year
                </h3>
                <ul className="mt-4 space-y-3">
                  {national.nationalTotals.map((total) => (
                    <li key={total.year} className="text-sm">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="font-medium text-foreground">{total.year}</span>
                        <span className="tabular-nums text-muted">{formatPeso(total.amount)}</span>
                      </span>
                      <span
                        aria-hidden
                        className="mt-1 block h-1.5 rounded-full bg-primary/80"
                        style={{
                          width: `${Math.max(
                            (total.amount /
                              Math.max(...national.nationalTotals.map((x) => x.amount), 1)) *
                              100,
                            2,
                          )}%`,
                        }}
                      />
                    </li>
                  ))}
                </ul>
              </Card>

              <Card>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">
                  Programs for Lucena City · FY{national.latestYear}
                </h3>
                <p className="mt-4 text-sm">
                  <span className="text-2xl font-semibold text-foreground">
                    {formatPeso(national.lucenaMatch.totalAmount)}
                  </span>{" "}
                  <span className="text-muted">
                    across {national.lucenaMatch.programCount} line items matching “Lucena City”
                  </span>
                </p>
                <ul className="mt-4 space-y-3 border-t border-border pt-3">
                  {national.lucenaMatch.topPrograms.map((program) => (
                    <li key={`${program.agencyId}-${program.name}`} className="text-xs leading-snug">
                      <span className="line-clamp-2 font-medium text-foreground">{program.name}</span>
                      <span className="block text-muted">
                        {formatPeso(program.amount)} · {program.department}
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-muted">
              Source:{" "}
              <a
                href="https://budget.bettergov.ph/docs"
                target="_blank"
                rel="noreferrer noopener"
                className="underline hover:text-primary"
              >
                BetterGov.ph PH Budget Data API
              </a>{" "}
              · Derived from DBM publications. Not an official government channel; verify against
              official DBM documents before citing in formal work.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
