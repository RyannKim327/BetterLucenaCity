export type Fare = {
  id?: string | number | null;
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

export const VEHICLE_TYPES = [
  { value: "tricycle", label: "Tricycle", description: "City-regulated tricycle fares under the Lucena City ordinance." },
  { value: "jeepney", label: "Jeepney", description: "Traditional and modern jeepneys under the LTFRB fare matrix." },
  { value: "bus", label: "Bus", description: "City and provincial buses, ordinary to luxury classes." },
  { value: "uv_express", label: "UV Express", description: "Van express services charged per kilometer." },
  { value: "taxi", label: "Taxi", description: "Metered taxis with a flag-down rate." },
  { value: "tnvs", label: "TNVS", description: "Ride-hailing vehicles with a base fare plus per-kilometer rate." },
] as const;

export function toNum(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export function formatPeso(v: number | null): string {
  if (v === null) return "—";
  return `₱${v.toLocaleString("en-PH", {
    minimumFractionDigits: v % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function roundFare(value: number): number {
  return Math.round(value * 4) / 4;
}

export function fareAtDistance(
  rate: { base_fare?: number | string | null; base_km?: number | string | null; per_km?: number | string | null; discounted_base_fare?: number | string | null; discounted_per_km?: number | string | null },
  km: number,
  discounted = false,
): number {
  const baseFare = toNum(discounted ? rate.discounted_base_fare : rate.base_fare) ?? 0;
  const perKm = toNum(discounted ? rate.discounted_per_km : rate.per_km) ?? 0;
  const covered = Math.max(0, toNum(rate.base_km) ?? 0);
  const billable = Math.max(0, km - covered);
  return roundFare(baseFare + billable * perKm);
}

export function fareDescription(rate: Fare): string {
  const base = toNum(rate.base_fare);
  const baseKm = toNum(rate.base_km);
  const perKm = toNum(rate.per_km);
  if (base && base > 0 && baseKm && baseKm > 0) {
    return `${formatPeso(base)} first ${baseKm} km + ${formatPeso(perKm)}/km`;
  }
  if (base && base > 0) return `${formatPeso(base)} base + ${formatPeso(perKm)}/km`;
  return `${formatPeso(perKm)}/km`;
}

export function formatMonth(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-PH", { month: "short", year: "numeric" });
}

export function dataSourceUrls(fare: Fare): string[] {
  const raw = fare.data_source;
  if (!raw) return [];
  const list = Array.isArray(raw) ? raw : [raw];
  return list.filter((s) => typeof s === "string" && /^https?:\/\//.test(s));
}
