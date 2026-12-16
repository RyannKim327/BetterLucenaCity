import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, MapPin, Users } from "lucide-react";
import { useLocale } from "@/components/theme/locale-provider";
import { LUCENA_BARANGAYS } from "@/lib/data/barangays";
import { api } from "@/lib/api";
import { Shimmer } from "@/components/ui/shimmer";

type BarangayRow = {
  name?: string;
  population?: number | string;
  [k: string]: unknown;
};

export default function BarangaysPage() {
  const { t } = useLocale();
  const [rows, setRows] = useState<BarangayRow[] | null>(null);

  useEffect(() => {
    let mounted = true;
    api.get("/api/population").then((res) => {
      if (!mounted) return;
      setRows(Array.isArray(res.data) ? res.data : []);
    }).catch(() => mounted && setRows([]));
    return () => { mounted = false; };
  }, []);

  const popMap = new Map<string, string>();
  for (const r of rows ?? []) {
    const name = String(r.name ?? "").trim();
    if (!name) continue;
    const pop = r.population;
    if (pop !== undefined && pop !== null && pop !== "") popMap.set(name.toLowerCase(), String(pop));
  }

  return (
    <div className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden />{t("home")}
        </Link>

        <header className="mt-8 max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">Pagkilala</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Barangays</h1>
          <p className="mt-4 text-muted">The 33 barangays of Lucena City. Population figures are shown when available from the public data source.</p>
        </header>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-surface p-5">
            <p className="text-xs uppercase tracking-wider text-muted">Barangays</p>
            <p className="mt-1 text-2xl font-semibold text-foreground">{LUCENA_BARANGAYS.length}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-5 sm:col-span-2">
            <p className="text-xs uppercase tracking-wider text-muted">Data source</p>
            <p className="mt-1 text-sm text-muted">PSA / local population records (via backend API when available).</p>
          </div>
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {LUCENA_BARANGAYS.map((name) => {
            const pop = popMap.get(name.toLowerCase());
            return (
              <div key={name} className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4">
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <MapPin className="h-4 w-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{name}</p>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                    <Users className="h-3.5 w-3.5" aria-hidden />
                    {rows === null ? (
                      <Shimmer className="h-3 w-16" />
                    ) : pop ? (
                      <span>Population: {Number(pop).toLocaleString("en-PH")}</span>
                    ) : (
                      <span>Lucena City, Quezon</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
