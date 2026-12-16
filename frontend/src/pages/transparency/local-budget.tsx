import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { useLocale } from "@/components/theme/locale-provider";
import { ShimmerCard } from "@/components/ui/shimmer";

type BudgetRow = {
  year: number;
  total_amount: number;
  amount?: number;
  count?: number;
  regions_count?: number;
  fund_sources_count?: number;
  agency_count?: number;
};

type RegionRow = {
  region: string;
  amount: number;
  count: number;
};

const BASE = "https://ph-budget-api-v2.bettergov.ph";
const LUCENA = "Lucena City, Quezon";

function peso(n: number): string {
  if (n >= 1_000_000_000) return `₱${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `₱${(n / 1_000_000).toFixed(2)}M`;
  return `₱${n.toLocaleString("en-PH")}`;
}

export default function LocalBudgetPage() {
  const { t } = useLocale();
  const [totals, setTotals] = useState<BudgetRow[] | null>(null);
  const [gaa, setGaa] = useState<BudgetRow[] | null>(null);
  const [regions, setRegions] = useState<RegionRow[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let mounted = true;
    const safe = async <T,>(url: string): Promise<T | null> => {
      try {
        const r = await fetch(url);
        if (!r.ok) return null;
        return (await r.json()) as T;
      } catch {
        return null;
      }
    };

    (async () => {
      const [tRes, gRes, rRes] = await Promise.all([
        safe<{ data?: BudgetRow[] }>(`${BASE}/api/v2/budget/totals?lgu=${encodeURIComponent(LUCENA)}`),
        safe<{ data?: BudgetRow[] }>(`${BASE}/api/v2/budget/gaa-totals?lgu=${encodeURIComponent(LUCENA)}`),
        safe<{ data?: RegionRow[] }>(`${BASE}/api/v2/budget/regions?lgu=${encodeURIComponent(LUCENA)}`),
      ]);
      if (!mounted) return;
      setTotals(tRes?.data ?? []);
      setGaa(gRes?.data ?? []);
      setRegions(rRes?.data ?? []);
      if (!tRes && !gRes && !rRes) setError(true);
    })();

    return () => { mounted = false; };
  }, []);

  const loading = totals === null || gaa === null || regions === null;

  return (
    <div className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <Link to="/transparency" className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden />{t("transparency")}
        </Link>

        <header className="mt-8 max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">Kagastusan</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Budget & Spending</h1>
          <p className="mt-4 text-muted">
            National appropriations and proposed projects selected for Lucena City, Quezon — from the enacted GAA, the NEP, and the House bill. Powered by the BetterGov.ph PH Budget Data API.
          </p>
        </header>

        {loading && (
          <div className="mt-10 space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => <ShimmerCard key={i} lines={2} />)}
            </div>
            <ShimmerCard lines={5} />
          </div>
        )}

        {!loading && error && (
          <div className="mt-10 rounded-xl border border-border bg-surface p-6 text-sm text-muted">{t("live_unavailable")}</div>
        )}

        {!loading && !error && (
          <>
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-border bg-surface p-5">
                <p className="text-xs uppercase tracking-wider text-muted">Selected LGU</p>
                <p className="mt-1 text-lg font-semibold text-foreground">{LUCENA}</p>
                <p className="mt-1 text-xs text-muted">Budget records tagged to this locality</p>
              </div>
              <div className="rounded-xl border border-border bg-surface p-5">
                <p className="text-xs uppercase tracking-wider text-muted">GAA years covered</p>
                <p className="mt-1 text-lg font-semibold text-foreground">{gaa?.length ? `${Math.min(...gaa.map(g=>g.year))}–${Math.max(...gaa.map(g=>g.year))}` : "—"}</p>
                <p className="mt-1 text-xs text-muted">Enacted national appropriations</p>
              </div>
              <div className="rounded-xl border border-border bg-surface p-5">
                <p className="text-xs uppercase tracking-wider text-muted">Latest GAA total</p>
                <p className="mt-1 text-lg font-semibold text-foreground">
                  {gaa && gaa.length ? peso((gaa.slice().sort((a,b)=>b.year-a.year)[0].total_amount ?? gaa.slice().sort((a,b)=>b.year-a.year)[0].amount ?? 0)) : "—"}
                </p>
                <p className="mt-1 text-xs text-muted">For the most recent covered year</p>
              </div>
            </div>

            {gaa && gaa.length > 0 && (
              <section className="mt-8 rounded-xl border border-border bg-surface p-5 sm:p-6">
                <h2 className="text-lg font-semibold text-foreground">Enacted GAA totals (by year)</h2>
                <p className="mt-1 text-sm text-muted">General Appropriations Act amounts selected for Lucena City.</p>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[520px] text-sm">
                    <thead>
                      <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted">
                        <th className="px-2 py-2">Year</th>
                        <th className="px-2 py-2">Amount</th>
                        <th className="px-2 py-2">Records</th>
                        <th className="px-2 py-2">Agencies</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {gaa.slice().sort((a,b)=>b.year-a.year).map((row) => (
                        <tr key={row.year}>
                          <td className="px-2 py-2 font-medium text-foreground">{row.year}</td>
                          <td className="px-2 py-2 text-foreground">{peso(row.total_amount ?? row.amount ?? 0)}</td>
                          <td className="px-2 py-2 text-muted">{row.count?.toLocaleString("en-PH") ?? "—"}</td>
                          <td className="px-2 py-2 text-muted">{row.agency_count?.toLocaleString("en-PH") ?? "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {totals && totals.length > 0 && (
              <section className="mt-6 rounded-xl border border-border bg-surface p-5 sm:p-6">
                <h2 className="text-lg font-semibold text-foreground">Budget totals (all sources)</h2>
                <p className="mt-1 text-sm text-muted">Combined totals across budget document sources.</p>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[520px] text-sm">
                    <thead>
                      <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted">
                        <th className="px-2 py-2">Year</th>
                        <th className="px-2 py-2">Amount</th>
                        <th className="px-2 py-2">Records</th>
                        <th className="px-2 py-2">Regions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {totals.slice().sort((a,b)=>b.year-a.year).map((row) => (
                        <tr key={row.year}>
                          <td className="px-2 py-2 font-medium text-foreground">{row.year}</td>
                          <td className="px-2 py-2 text-foreground">{peso(row.total_amount ?? row.amount ?? 0)}</td>
                          <td className="px-2 py-2 text-muted">{row.count?.toLocaleString("en-PH") ?? "—"}</td>
                          <td className="px-2 py-2 text-muted">{row.regions_count?.toLocaleString("en-PH") ?? "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {regions && regions.length > 0 && (
              <section className="mt-6 rounded-xl border border-border bg-surface p-5 sm:p-6">
                <h2 className="text-lg font-semibold text-foreground">By region</h2>
                <div className="mt-4 space-y-2">
                  {regions.map((r) => (
                    <div key={r.region} className="flex items-center justify-between gap-4 rounded-lg bg-background px-3 py-2 text-sm">
                      <span className="text-foreground">{r.region || "Unspecified"}</span>
                      <span className="shrink-0 font-medium text-foreground">{peso(r.amount)}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <p className="mt-6 text-xs text-muted">
              Source:{" "}
              <a href="https://ph-budget-api-v2.bettergov.ph/" target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-primary hover:underline">
                BetterGov.ph PH Budget Data API <ExternalLink className="h-3 w-3" aria-hidden />
              </a>. Data is indicative of national allocations tagged to the locality and may not represent the full city budget.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
