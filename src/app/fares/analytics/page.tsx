import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { FareAnalytics } from "@/components/fares/fare-analytics";
import { getTransportFares } from "@/lib/data/fares";
import { VEHICLE_TYPES, type VehicleType } from "@/types/fare";

export const metadata: Metadata = {
  title: "Fare Analytics",
  description:
    "Track how Lucena City tricycle fares and the national LTFRB fare matrix changed over time, then compare rates across vehicle types and variants.",
  keywords: [
    "Lucena City fare trend",
    "fare analytics",
    "LTFRB fare matrix",
    "pamasahe chart",
  ],
};

interface PageProps {
  searchParams: Promise<{ vehicle?: string }>;
}

export default async function FareAnalyticsPage({ searchParams }: PageProps) {
  const { vehicle } = await searchParams;
  const fares = await getTransportFares();

  const available = VEHICLE_TYPES.filter((type) =>
    fares.some((fare) => fare.vehicle_type === type.value),
  );
  const validVehicle =
    vehicle && available.some((type) => type.value === vehicle)
      ? (vehicle as VehicleType)
      : undefined;
  const initialVehicle = validVehicle ?? available[0]?.value;

  return (
    <div>
      <PageHeader
        eyebrow="Pamasahe · Analytics"
        title="Fare-rate analytics"
        description="See how minimum fares and per-kilometer rates moved across effectivity dates. Pick a vehicle tab to compare every published rate for that mode, or follow the cross-vehicle trend."
      />

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Link
          href="/fares"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to fare rates
        </Link>

        <div className="mt-6">
          <FareAnalytics fares={fares} initialVehicle={initialVehicle} />
        </div>

        <p className="mt-6 text-xs leading-relaxed text-on-surface-variant">
          Charts use approved fare records only. Computed values follow the published fare structure:
          the base fare covers the first few kilometers, then every succeeding kilometer is charged at
          the per-kilometer rate, with final fares rounded to the nearest ₱0.25 for discounted rates.
        </p>
      </section>
    </div>
  );
}
