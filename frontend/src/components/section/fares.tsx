import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, PhilippinePeso } from "lucide-react";
import { api } from "@/lib/api";
import { useLocale } from "@/components/theme/locale-provider";
import { ShimmerCard } from "@/components/ui/shimmer";

type Fare = {
  base_fare?: number | string | null;
  base_km?: number | string | null;
  per_km?: number | string | null;
  discounted_base_fare?: number | string | null;
  discounted_per_km?: number | string | null;
  effective_month?: string | null;
  locality?: string | null;
  notes?: string | null;
  ordinance?: string | null;
  variant?: string | null;
  vehicle_type?: string | null;
  data_source?: string | null;
};

const PREFERRED_VARIANT: Record<string, string> = {
  tricycle: "Regular",
  jeepney: "Traditional",
  bus: "City Ordinary",
  uv_express: "Traditional",
  taxi: "Regular",
  tnvs: "Sedan",
};

const VEHICLE_LABELS: Record<string, string> = {
  tricycle: "Tricycle",
  jeepney: "Jeepney",
  bus: "Bus",
  uv_express: "UV Express",
  taxi: "Taxi",
  tnvs: "TNVS",
};

const ORDER = ["tricycle", "jeepney", "bus", "uv_express", "taxi", "tnvs"];

function toNum(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function formatPeso(v: number | null): string {
  if (v === null) return "—";
  return `₱${v.toLocaleString("en-PH", {
    minimumFractionDigits: v % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatMonth(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-PH", { month: "short", year: "numeric" });
}

function pickLatest(fares: Fare[]): { fare: Fare; count: number }[] {
  const byType = new Map<string, Fare[]>();
  for (const f of fares) {
    const type = (f.vehicle_type || "").toLowerCase();
    if (!type) continue;
    const arr = byType.get(type) ?? [];
    arr.push(f);
    byType.set(type, arr);
  }

  const result: { fare: Fare; count: number }[] = [];
  for (const [type, rows] of byType) {
    const newest = rows.reduce((a, b) => {
      const da = new Date(a.effective_month || 0).getTime();
      const db = new Date(b.effective_month || 0).getTime();
      return db > da ? b : a;
    }).effective_month;
    const current = rows.filter((r) => r.effective_month === newest);
    const preferred = PREFERRED_VARIANT[type];
    const fare =
      current.find((r) => (r.variant || "").toLowerCase() === preferred?.toLowerCase()) ??
      current[0];
    result.push({ fare, count: current.length });
  }

  return result.sort((a, b) => {
    const ai = ORDER.indexOf((a.fare.vehicle_type || "").toLowerCase());
    const bi = ORDER.indexOf((b.fare.vehicle_type || "").toLowerCase());
    return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
  });
}

export default function FaresSection() {
  const { t } = useLocale();
  const [fares, setFares] = useState<Fare[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let mounted = true;
    api
      .get("/api/fares")
      .then((res) => {
        if (!mounted) return;
        const data = Array.isArray(res.data) ? res.data : [];
        setFares(data);
      })
      .catch(() => {
        if (!mounted) return;
        setError(true);
        setFares([]);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const picked = fares ? pickLatest(fares) : [];

  return (
    <section id="fares" className="scroll-mt-20 border-b border-border bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium uppercase tracking-wide text-primary">
              {t("fair_rates")}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {t("fares_intro")}
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              {t("fare_disclaimer")}
            </p>
          </div>
        </div>

        {fares === null && (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <ShimmerCard key={i} lines={2} />
            ))}
          </div>
        )}

        {fares !== null && (error || picked.length === 0) && (
          <div className="mt-10 rounded-xl border border-border bg-surface p-6 text-sm text-muted">
            {t("fares_unavailable")}
          </div>
        )}

        {fares !== null && picked.length > 0 && (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {picked.map(({ fare, count }) => {
              const type = (fare.vehicle_type || "").toLowerCase();
              const base = toNum(fare.base_fare);
              const perKm = toNum(fare.per_km);
              const baseKm = toNum(fare.base_km);
              return (
                <article
                  key={`${type}-${fare.effective_month}-${fare.variant}`}
                  className="flex flex-col rounded-xl border border-border bg-surface p-5 transition hover:border-primary/40 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium uppercase tracking-wider text-muted">
                      {VEHICLE_LABELS[type] ?? type}
                    </span>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <PhilippinePeso className="h-4 w-4" aria-hidden />
                    </span>
                  </div>

                  <p className="mt-3 text-2xl font-bold tracking-tight text-foreground">
                    {formatPeso(base && base > 0 ? base : perKm)}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {base && base > 0
                      ? baseKm && baseKm > 0
                        ? `first ${baseKm} km + ${formatPeso(perKm)}/km`
                        : `${t("fare_base")}`
                      : t("fare_per_km")}
                  </p>

                  <div className="mt-4 space-y-1 text-xs text-muted">
                    <p>
                      <span className="font-medium text-foreground/80">
                        {t("fare_type")}:
                      </span>{" "}
                      {fare.variant || "—"}
                      {count > 1 ? ` · ${count} rates` : ""}
                    </p>
                    <p>
                      <span className="font-medium text-foreground/80">
                        {t("fare_source")}:
                      </span>{" "}
                      {fare.ordinance || fare.data_source || "—"}
                    </p>
                  </div>

                  <p className="mt-auto pt-4 text-xs text-muted">
                    Effective {formatMonth(fare.effective_month)}
                  </p>
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted">
            <ArrowRight className="h-3.5 w-3.5 text-primary" aria-hidden />
            <span>{t("fare_disclaimer")}</span>
          </div>
          <Link
            to="/fares"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            {t("view_all")}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
