import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, BarChart3, PhilippinePeso } from "lucide-react";
import { api } from "@/lib/api";
import { useLocale } from "@/components/theme/locale-provider";
import { ShimmerCard } from "@/components/ui/shimmer";

type Fare = {
  id?: number | string;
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
  data_source?: string | string[] | null;
};

const VEHICLE_META: Record<string, { label: string; description: string }> = {
  tricycle: { label: "Tricycle", description: "Local tricycle routes regulated by the Lucena City fare ordinance." },
  jeepney: { label: "Jeepney", description: "PUJ routes under the LTFRB national fare matrix." },
  bus: { label: "Bus", description: "City/ordinary bus rates under the LTFRB fare matrix." },
  uv_express: { label: "UV Express", description: "UV Express services under the LTFRB fare matrix." },
  taxi: { label: "Taxi", description: "Taxi meter/flagdown rates under the LTFRB fare matrix." },
  tnvs: { label: "TNVS", description: "Transport network vehicle services (TNVS) rates." },
};
const ORDER = ["tricycle", "jeepney", "bus", "uv_express", "taxi", "tnvs"];

function toNum(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
function formatPeso(v: number | null): string {
  if (v === null) return "—";
  return `₱${v.toLocaleString("en-PH", { minimumFractionDigits: v % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;
}
function formatMonth(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-PH", { month: "long", year: "numeric" });
}
function fareDesc(base: number | null, baseKm: number | null, perKm: number | null): string {
  if (base !== null && base > 0 && baseKm !== null && baseKm > 0) {
    return `${formatPeso(base)} first ${baseKm} km + ${formatPeso(perKm)}/km`;
  }
  if (base !== null && base > 0) return `${formatPeso(base)} base + ${formatPeso(perKm)}/km`;
  if (perKm !== null) return `${formatPeso(perKm)}/km`;
  return "—";
}
function fareAtDistance(base: number | null, baseKm: number | null, perKm: number | null, km: number): number | null {
  const b = base ?? 0;
  const bk = baseKm ?? 0;
  const pk = perKm ?? 0;
  if (b === 0 && pk === 0) return null;
  if (km <= bk) return b;
  return b + Math.max(0, km - bk) * pk;
}
function normalizeSources(raw: Fare["data_source"]): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter((s) => typeof s === "string");
  if (typeof raw === "string") return raw.split(",").map((s) => s.trim()).filter(Boolean);
  return [];
}

export default function FaresPage() {
  const { t } = useLocale();
  const [fares, setFares] = useState<Fare[] | null>(null);

  useEffect(() => {
    let mounted = true;
    api.get("/api/fares").then((res) => {
      if (!mounted) return;
      setFares(Array.isArray(res.data) ? res.data : []);
    }).catch(() => mounted && setFares([]));
    return () => { mounted = false; };
  }, []);

  const groups = useMemo(() => {
    const byType = new Map<string, Fare[]>();
    for (const f of fares ?? []) {
      const type = (f.vehicle_type || "").toLowerCase();
      if (!type) continue;
      (byType.get(type) ?? byType.set(type, []).get(type)!).push(f);
    }
    return ORDER.filter((t) => byType.has(t)).map((type) => ({
      type,
      ...(VEHICLE_META[type] ?? { label: type, description: "" }),
      rows: (byType.get(type) ?? []).sort((a, b) => {
        const da = new Date(a.effective_month || 0).getTime();
        const db = new Date(b.effective_month || 0).getTime();
        return db - da || (a.variant || "").localeCompare(b.variant || "");
      }),
    }));
  }, [fares]);

  const latest = useMemo(() => {
    if (!fares || fares.length === 0) return null;
    return fares.reduce((a, b) => (new Date(b.effective_month || 0) > new Date(a.effective_month || 0) ? b : a)).effective_month ?? null;
  }, [fares]);

  return (
    <div className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden />{t("home")}
        </Link>

        <header className="mt-8 max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">Pamasahe · Public transport</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Fares & fare matrix</h1>
          <p className="mt-4 text-muted">
            Minimum fares, per-kilometer rates, and student / senior / PWD discounts for Lucena City tricycles and nationally regulated transport. Every record shows its effectivity date and source.
          </p>
        </header>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-surface p-5">
            <p className="text-xs uppercase tracking-wider text-muted">Fare records</p>
            <p className="mt-1 text-2xl font-semibold text-foreground">{fares ? fares.length : "—"}</p>
            <p className="mt-1 text-xs text-muted">Approved and published</p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-5">
            <p className="text-xs uppercase tracking-wider text-muted">Vehicle types</p>
            <p className="mt-1 text-2xl font-semibold text-foreground">{fares ? groups.length : "—"}</p>
            <p className="mt-1 text-xs text-muted">{groups.map((g) => g.label).join(" · ") || "—"}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-5">
            <p className="text-xs uppercase tracking-wider text-muted">Latest effectivity</p>
            <p className="mt-1 text-2xl font-semibold text-foreground">{latest ? formatMonth(latest) : "—"}</p>
            <p className="mt-1 text-xs text-muted">Most recent approved rate</p>
          </div>
        </div>

        {fares === null && (
          <div className="mt-10 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => <ShimmerCard key={i} lines={4} />)}
          </div>
        )}

        {fares !== null && groups.length === 0 && (
          <div className="mt-10 rounded-xl border border-border bg-surface p-6 text-sm text-muted">
            {t("fares_unavailable")}
          </div>
        )}

        {fares !== null && groups.length > 0 && (
          <div className="mt-10 space-y-6">
            {groups.map((group) => (
              <section key={group.type} className="rounded-xl border border-border bg-surface p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <PhilippinePeso className="h-4 w-4" aria-hidden />
                      </span>
                      <h2 className="text-lg font-semibold tracking-tight text-foreground">{group.label}</h2>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-muted">{group.description}</p>
                  </div>
                  <span className="shrink-0 text-xs text-muted">{group.rows.length} rates</span>
                </div>

                <div className="mt-4 overflow-x-auto rounded-lg border border-border">
                  <table className="w-full min-w-[680px] text-sm">
                    <thead className="bg-background">
                      <tr>
                        {["Variant", "Effective", "Regular", "Discounted (Student/Senior/PWD)", "5 km trip"].map((h) => (
                          <th key={h} className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-muted">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {group.rows.map((fare, i) => {
                        const base = toNum(fare.base_fare);
                        const baseKm = toNum(fare.base_km);
                        const perKm = toNum(fare.per_km);
                        const dBase = toNum(fare.discounted_base_fare);
                        const dPerKm = toNum(fare.discounted_per_km);
                        const reg5 = fareAtDistance(base, baseKm, perKm, 5);
                        const disc5 = fareAtDistance(dBase, baseKm, dPerKm, 5);
                        return (
                          <tr key={fare.id ?? `${group.type}-${i}`} className="align-top">
                            <td className="px-3 py-3">
                              <p className="font-medium text-foreground">{fare.variant || "—"}</p>
                              <p className="text-xs text-muted">{fare.locality || "—"}</p>
                              {fare.ordinance && <p className="mt-1 text-xs text-muted">{fare.ordinance}</p>}
                              {normalizeSources(fare.data_source).slice(0, 1).map((u) => (
                                <a key={u} href={u} target="_blank" rel="noreferrer noopener" className="mt-1 block truncate text-xs text-primary hover:underline">{u}</a>
                              ))}
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 text-muted">{formatMonth(fare.effective_month)}</td>
                            <td className="px-3 py-3 text-foreground">{fareDesc(base, baseKm, perKm)}</td>
                            <td className="px-3 py-3 text-muted">{fareDesc(dBase, baseKm, dPerKm)}</td>
                            <td className="px-3 py-3">
                              <p className="font-medium text-foreground">{formatPeso(reg5)}</p>
                              <p className="text-xs text-muted">{formatPeso(disc5)} discounted</p>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
          </div>
        )}

        <div className="mt-8 rounded-xl border border-primary/20 bg-primary/5 p-5">
          <div className="flex items-start gap-3">
            <BarChart3 className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
            <div>
              <h2 className="text-sm font-semibold text-foreground">How fares are published</h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Each fare is cross-checked against the cited ordinance or LTFRB order before a validator approves it. Local tricycle rates come from Lucena City ordinances, while jeepney, bus, UV Express, and TNVS rates follow the national LTFRB matrix. Discounts reflect the 20% statutory fare reduction for students, senior citizens, and persons with disabilities.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
