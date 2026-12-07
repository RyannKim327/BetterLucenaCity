export type VehicleType =
  | "tricycle"
  | "jeepney"
  | "bus"
  | "uv_express"
  | "taxi"
  | "tnvs";

export interface FareRate {
  id: string;
  vehicle_type: VehicleType;
  variant: string;
  locality: string;
  base_fare: number;
  base_km: number;
  per_km: number;
  discounted_base_fare: number;
  discounted_per_km: number;
  effective_month: string;
  ordinance: string | null;
  notes: string | null;
  data_source: string[] | null;
  date_added: string | null;
}

export const VEHICLE_TYPES: {
  value: VehicleType;
  label: string;
  short: string;
  description: string;
}[] = [
  {
    value: "tricycle",
    label: "Tricycle",
    short: "Trike",
    description: "City-regulated tricycle fares under the Lucena City ordinance.",
  },
  {
    value: "jeepney",
    label: "Jeepney",
    short: "Jeep",
    description: "Traditional and modern jeepneys under the LTFRB fare matrix.",
  },
  {
    value: "bus",
    label: "Bus",
    short: "Bus",
    description: "City and provincial buses, ordinary to luxury classes.",
  },
  {
    value: "uv_express",
    label: "UV Express",
    short: "UV",
    description: "Van express services charged per kilometer.",
  },
  {
    value: "taxi",
    label: "Taxi",
    short: "Taxi",
    description: "Metered taxis with a flag-down rate.",
  },
  {
    value: "tnvs",
    label: "TNVS",
    short: "TNVS",
    description: "Ride-hailing vehicles with a base fare plus per-kilometer rate.",
  },
];

export function vehicleLabel(type: string): string {
  return VEHICLE_TYPES.find((v) => v.value === type)?.label ?? type;
}

/**
 * Fare for a trip of `km` kilometers.
 * Piecewise: the first `base_km` kilometers cost `base_fare`, and every
 * succeeding kilometer costs `per_km` (or the discounted rates).
 */
export function fareAtDistance(
  rate: Pick<
    FareRate,
    "base_fare" | "base_km" | "per_km" | "discounted_base_fare" | "discounted_per_km"
  >,
  km: number,
  discounted = false,
): number {
  const baseFare = discounted ? rate.discounted_base_fare : rate.base_fare;
  const perKm = discounted ? rate.discounted_per_km : rate.per_km;
  const covered = Math.max(0, rate.base_km);
  const billable = Math.max(0, km - covered);
  return roundFare(baseFare + billable * perKm);
}

/** LTFRB rounds final fares to the nearest PHP 0.25. */
export function roundFare(value: number): number {
  return Math.round(value * 4) / 4;
}

export function formatFare(value: number): string {
  const fixed = Number.isInteger(value) ? value.toFixed(0) : value.toFixed(2);
  return `₱${Number(fixed).toLocaleString("en-PH", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function fareDescription(
  rate: Pick<FareRate, "base_fare" | "base_km" | "per_km">,
): string {
  if (rate.base_fare > 0 && rate.base_km > 0) {
    return `${formatFare(rate.base_fare)} first ${formatKm(rate.base_km)} + ${formatFare(rate.per_km)}/km`;
  }
  if (rate.base_fare > 0) {
    return `${formatFare(rate.base_fare)} base + ${formatFare(rate.per_km)}/km`;
  }
  return `${formatFare(rate.per_km)}/km`;
}

export function formatKm(km: number): string {
  const value = Number.isInteger(km) ? String(km) : km.toFixed(1);
  return `${value} km`;
}

export function formatMonth(iso: string): string {
  const date = new Date(`${iso.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  const day = iso.slice(8, 10);
  if (iso.length >= 10 && day !== "01") {
    return date.toLocaleDateString("en-PH", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
  return date.toLocaleDateString("en-PH", { month: "short", year: "numeric" });
}
