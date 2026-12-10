import Link from "next/link";
import { getTransportFares } from "@/lib/data/fares";
import {
  formatFare,
  formatKm,
  formatMonth,
  VEHICLE_TYPES,
  type FareRate,
  type VehicleType,
} from "@/types/fare";

const PREFERRED_VARIANT: Record<VehicleType, string> = {
  tricycle: "Regular",
  jeepney: "Traditional",
  bus: "City Ordinary",
  uv_express: "Traditional",
  taxi: "Regular",
  tnvs: "Sedan",
};

function latestFor(rows: FareRate[]): {
  fare: FareRate;
  variantCount: number;
} | null {
  if (rows.length === 0) return null;
  const newestMonth = rows.reduce(
    (latest, fare) => (fare.effective_month > latest ? fare.effective_month : latest),
    rows[0].effective_month,
  );
  const current = rows.filter((fare) => fare.effective_month === newestMonth);
  const preferred = PREFERRED_VARIANT[current[0].vehicle_type];
  const fare = current.find((row) => row.variant === preferred) ?? current[0];
  return { fare, variantCount: current.length };
}

function rateSummary(fare: FareRate): string {
  if (fare.base_fare > 0 && fare.base_km > 0) {
    return `first ${formatKm(fare.base_km)} + ${formatFare(fare.per_km)}/km`;
  }
  if (fare.base_fare > 0) {
    return `base + ${formatFare(fare.per_km)}/km`;
  }
  return "per kilometer";
}

export default async function FaresSection() {
  const fares = await getTransportFares();

  const latest = VEHICLE_TYPES.map((type) => {
    const result = latestFor(fares.filter((fare) => fare.vehicle_type === type.value));
    return result ? { type, ...result } : null;
  }).filter((entry): entry is { type: (typeof VEHICLE_TYPES)[number]; fare: FareRate; variantCount: number } => entry !== null);

  if (latest.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6" aria-labelledby="fares-heading">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 id="fares-heading" className="text-2xl font-semibold tracking-tight">
            Latest transport fares
          </h2>
          <p className="mt-1 text-sm text-on-surface-variant">
            Most recent approved rates. Students, senior citizens, and PWDs get a 20% discount.
          </p>
        </div>
        <Link href="/fares" className="shrink-0 text-sm font-medium text-primary hover:underline">
          View fare matrix →
        </Link>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {latest.map(({ type, fare, variantCount }) => (
          <Link
            key={type.value}
            href="/fares"
            className="group flex flex-col rounded-card border border-outline-variant/40 bg-surface-container-low p-4 shadow-elevation-1 transition-all hover:border-primary/30 hover:shadow-elevation-2"
          >
            <p className="text-xs font-medium uppercase tracking-widest text-secondary">{type.label}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight group-hover:text-primary">
              {formatFare(fare.base_fare > 0 ? fare.base_fare : fare.per_km)}
            </p>
            <p className="mt-0.5 text-sm text-on-surface">{rateSummary(fare)}</p>
            <p className="mt-1 text-xs text-on-surface-variant">
              {fare.variant}
              {variantCount > 1 ? ` · ${variantCount} rates` : ""}
            </p>
            <p className="mt-auto pt-3 text-xs text-on-surface-variant">
              Effective {formatMonth(fare.effective_month)}
            </p>
          </Link>
        ))}
      </div>

      <p className="mt-3 text-xs leading-relaxed text-on-surface-variant">
        Rates are validated against their ordinance or LTFRB order before publishing.{" "}
        <Link href="/fares/analytics" className="font-medium text-primary hover:underline">
          See the fare trend →
        </Link>
      </p>
    </section>
  );
}
