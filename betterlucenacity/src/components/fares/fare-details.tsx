import {
  fareAtDistance,
  fareDescription,
  formatFare,
  formatKm,
  formatMonth,
  vehicleLabel,
  type FareRate,
} from "@/types/fare"

type FareDetailsProps = {
  fare: Pick<
    FareRate,
    | "vehicle_type"
    | "variant"
    | "locality"
    | "base_fare"
    | "base_km"
    | "per_km"
    | "discounted_base_fare"
    | "discounted_per_km"
    | "effective_month"
    | "ordinance"
    | "notes"
  >
}

export function FareDetails({ fare }: FareDetailsProps) {
  const rows: { label: string; value: string }[] = [
    { label: "Vehicle type", value: vehicleLabel(fare.vehicle_type) },
    { label: "Variant", value: fare.variant },
    { label: "Locality", value: fare.locality },
    { label: "Regular rate", value: fareDescription(fare) },
    {
      label: "Discounted rate",
      value: fareDescription({
        base_fare: fare.discounted_base_fare,
        base_km: fare.base_km,
        per_km: fare.discounted_per_km,
      }),
    },
    { label: "Effective", value: formatMonth(fare.effective_month) },
    {
      label: "Fare at 5 km",
      value: `${formatFare(fareAtDistance(fare, 5))} regular · ${formatFare(fareAtDistance(fare, 5, true))} discounted`,
    },
  ]
  if (fare.base_km > 0) {
    rows.splice(3, 0, { label: "Covered distance", value: formatKm(fare.base_km) })
  }

  return (
    <div className="mt-3 space-y-3">
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label} className="rounded-xl bg-surface-container px-3 py-2">
            <dt className="text-xs uppercase tracking-wide text-on-surface-variant">{row.label}</dt>
            <dd className="mt-0.5 font-medium text-on-surface">{row.value}</dd>
          </div>
        ))}
      </dl>
      {fare.ordinance && (
        <p className="text-xs leading-relaxed text-on-surface-variant">
          <span className="font-medium text-on-surface">Basis:</span> {fare.ordinance}
        </p>
      )}
      {fare.notes && (
        <p className="text-xs leading-relaxed text-on-surface-variant">{fare.notes}</p>
      )}
    </div>
  )
}
