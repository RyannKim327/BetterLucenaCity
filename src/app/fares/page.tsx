import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BarChart3, Plus, ReceiptText } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { getTransportFares } from "@/lib/data/fares";
import {
  fareAtDistance,
  fareDescription,
  formatFare,
  formatMonth,
  VEHICLE_TYPES,
  type FareRate,
} from "@/types/fare";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Transport Fares",
  description:
    "Tricycle, jeepney, bus, UV Express, and TNVS fare rates for Lucena City and the LTFRB national matrix, with effectivity dates and sources.",
  keywords: [
    "Lucena City fare matrix",
    "tricycle fare Lucena",
    "jeepney fare",
    "LTFRB fare",
    "pamasahe Lucena",
  ],
};

function latestMonth(fares: FareRate[]): string | null {
  if (fares.length === 0) return null;
  return fares.reduce(
    (latest, fare) => (fare.effective_month > latest ? fare.effective_month : latest),
    fares[0].effective_month,
  );
}

export default async function FaresPage() {
  const fares = await getTransportFares();
  const groups = VEHICLE_TYPES.map((type) => ({
    ...type,
    rows: fares.filter((fare) => fare.vehicle_type === type.value),
  })).filter((group) => group.rows.length > 0);
  const updated = latestMonth(fares);

  return (
    <div>
      <PageHeader
        eyebrow="Pamasahe · Public transport"
        title="Fares & fare matrix"
        description="Minimum fares, per-kilometer rates, and student / senior / PWD discounts for Lucena City tricycles and nationally regulated transport. Every record shows its effectivity date and the ordinance or LTFRB order it comes from."
      />

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-card border border-outline-variant/40 bg-surface-container-low p-5 shadow-elevation-1">
            <p className="text-xs uppercase tracking-widest text-on-surface-variant">Fare records</p>
            <p className="mt-1 text-2xl font-semibold text-on-surface">{fares.length}</p>
            <p className="mt-1 text-xs text-on-surface-variant">Approved and published</p>
          </div>
          <div className="rounded-card border border-outline-variant/40 bg-surface-container-low p-5 shadow-elevation-1">
            <p className="text-xs uppercase tracking-widest text-on-surface-variant">Vehicle types</p>
            <p className="mt-1 text-2xl font-semibold text-on-surface">{groups.length}</p>
            <p className="mt-1 text-xs text-on-surface-variant">
              {groups.map((group) => group.label).join(" · ") || "No data yet"}
            </p>
          </div>
          <div className="rounded-card border border-outline-variant/40 bg-surface-container-low p-5 shadow-elevation-1">
            <p className="text-xs uppercase tracking-widest text-on-surface-variant">Latest effectivity</p>
            <p className="mt-1 text-2xl font-semibold text-on-surface">
              {updated ? formatMonth(updated) : "—"}
            </p>
            <p className="mt-1 text-xs text-on-surface-variant">Most recent approved rate</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/fares/analytics"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-on-primary shadow-elevation-1 hover:bg-primary/90"
          >
            <BarChart3 className="h-4 w-4" /> View fare analytics
          </Link>
          <Link
            href="/contribute/fares"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-outline-variant bg-surface px-5 text-sm font-medium text-on-surface hover:bg-surface-container"
          >
            <Plus className="h-4 w-4" /> Add fare data
          </Link>
        </div>

        {groups.length === 0 ? (
          <Card className="mt-8">
            <div className="flex items-start gap-3">
              <ReceiptText className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <h2 className="text-sm font-semibold">No approved fare records yet</h2>
                <p className="mt-1 text-sm leading-relaxed text-on-surface-variant">
                  Fare contributions appear here after a validator approves them. If you have an
                  ordinance or LTFRB fare matrix, you can submit it through{" "}
                  <Link href="/contribute/fares" className="font-medium text-primary hover:underline">
                    Contribute · Transport fare
                  </Link>
                  .
                </p>
              </div>
            </div>
          </Card>
        ) : (
          <div className="mt-8 space-y-6">
            {groups.map((group) => (
              <Card key={group.value}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold tracking-tight">{group.label}</h2>
                    <p className="mt-1 text-sm leading-relaxed text-on-surface-variant">{group.description}</p>
                  </div>
                  <Link
                    href={`/fares/analytics?vehicle=${group.value}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                  >
                    Trend <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="mt-4 overflow-x-auto rounded-xl border border-outline-variant/40">
                  <table className="w-full min-w-[640px] text-sm">
                    <thead className="bg-surface-container">
                      <tr>
                        <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Variant</th>
                        <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Effective</th>
                        <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Regular</th>
                        <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Discounted</th>
                        <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-on-surface-variant">5 km trip</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/20">
                      {group.rows.map((fare) => (
                        <tr key={fare.id} className="align-top odd:bg-surface-container-low even:bg-surface-container/60">
                          <td className="px-3 py-3">
                            <p className="font-medium text-on-surface">{fare.variant}</p>
                            <p className="text-xs text-on-surface-variant">{fare.locality}</p>
                            {fare.ordinance && (
                              <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">{fare.ordinance}</p>
                            )}
                            {fare.notes && (
                              <details className="mt-1">
                                <summary className="cursor-pointer text-xs font-medium text-primary">Notes</summary>
                                <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">{fare.notes}</p>
                              </details>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 text-on-surface-variant">{formatMonth(fare.effective_month)}</td>
                          <td className="px-3 py-3 text-on-surface">{fareDescription(fare)}</td>
                          <td className="px-3 py-3 text-on-surface-variant">
                            {fareDescription({
                              base_fare: fare.discounted_base_fare,
                              base_km: fare.base_km,
                              per_km: fare.discounted_per_km,
                            })}
                          </td>
                          <td className="px-3 py-3">
                            <p className="font-medium text-on-surface">{formatFare(fareAtDistance(fare, 5))}</p>
                            <p className="text-xs text-on-surface-variant">
                              {formatFare(fareAtDistance(fare, 5, true))} discounted
                            </p>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                  {Array.from(new Set(group.rows.flatMap((fare) => fare.data_source ?? []))).map((url) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="truncate text-xs font-medium text-primary hover:underline"
                    >
                      {new URL(url).hostname.replace(/^www\./, "")}
                    </a>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}

        <div className="mt-8 rounded-card border border-primary/20 bg-primary-container/30 p-5">
          <h2 className="text-sm font-semibold text-on-surface">How fares are published</h2>
          <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
            Each fare is cross-checked against the cited ordinance or LTFRB order before a validator
            approves it. Approved records are locked; corrections go through a new discussion so the
            change is reviewed. Local tricycle rates come from Lucena City ordinances, while jeepney,
            bus, UV Express, and TNVS rates follow the national LTFRB matrix.
          </p>
          <p className="mt-2 text-xs leading-relaxed text-on-surface-variant">
            Discounts reflect the 20% statutory fare reduction for students, senior citizens, and
            persons with disabilities, rounded to the nearest ₱0.25 where required.
          </p>
        </div>
      </section>
    </div>
  );
}
