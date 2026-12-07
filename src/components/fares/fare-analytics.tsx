"use client"

import { useMemo, useState } from "react"
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import {
  fareAtDistance,
  formatFare,
  formatMonth,
  vehicleLabel,
  VEHICLE_TYPES,
  type FareRate,
  type VehicleType,
} from "@/types/fare"

const SERIES_COLORS = [
  "var(--primary)",
  "var(--secondary)",
  "#2e9e6b",
  "#d97706",
  "#9333ea",
  "var(--outline)",
]

type Metric = "base" | "per_km" | "at5" | "discounted"

const METRICS: { value: Metric; label: string; hint: string }[] = [
  { value: "base", label: "Minimum fare", hint: "Published base fare for the covered distance." },
  { value: "per_km", label: "Rate per kilometer", hint: "Charge for every succeeding kilometer." },
  { value: "at5", label: "Fare at 5 km", hint: "Computed regular fare for a 5-kilometer trip." },
  { value: "discounted", label: "Discounted fare at 5 km", hint: "Computed student / senior / PWD fare for a 5-kilometer trip." },
]

function metricValue(fare: FareRate, metric: Metric): number {
  switch (metric) {
    case "base":
      return fare.base_fare
    case "per_km":
      return fare.per_km
    case "discounted":
      return fareAtDistance(fare, 5, true)
    default:
      return fareAtDistance(fare, 5)
  }
}

/**
 * Build one row per effectivity month with a column per series key.
 * When a series has more than one matching record in a month, the lowest
 * published value is used so the line stays a fair "entry rate" comparison.
 */
function buildTrend(
  rows: FareRate[],
  seriesKeys: string[],
  keyOf: (fare: FareRate) => string,
  metric: Metric,
): Record<string, string | number | null>[] {
  const months = Array.from(new Set(rows.map((fare) => fare.effective_month.slice(0, 7)))).sort()

  return months.map((month) => {
    const point: Record<string, string | number | null> = { month }
    for (const key of seriesKeys) {
      const candidates = rows.filter(
        (fare) => fare.effective_month.slice(0, 7) === month && keyOf(fare) === key,
      )
      point[key] = candidates.length === 0
        ? null
        : Math.min(...candidates.map((fare) => metricValue(fare, metric)))
    }
    return point
  })
}

function TrendChart({
  data,
  seriesKeys,
  emptyText,
}: {
  data: Record<string, string | number | null>[]
  seriesKeys: string[]
  emptyText: string
}) {
  if (data.length === 0 || seriesKeys.length === 0) {
    return (
      <p className="flex h-80 items-center justify-center rounded-xl border border-dashed border-outline-variant bg-surface-container text-sm text-on-surface-variant">
        {emptyText}
      </p>
    )
  }

  return (
    <div className="mt-4 h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--outline-variant)" />
          <XAxis dataKey="month" tickFormatter={(value) => formatMonth(`${value}-01`)} tick={{ fontSize: 12 }} />
          <YAxis tickFormatter={(value) => `₱${value}`} tick={{ fontSize: 12 }} width={56} />
          <Tooltip
            formatter={(value) => (value == null ? "—" : formatFare(Number(value)))}
            labelFormatter={(value) => formatMonth(`${value}-01`)}
            contentStyle={{ backgroundColor: "var(--surface-container-low)", color: "var(--on-surface)", border: "1px solid var(--outline-variant)" }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {seriesKeys.map((key, index) => (
            <Line
              key={key}
              type="monotone"
              dataKey={key}
              name={key}
              stroke={SERIES_COLORS[index % SERIES_COLORS.length]}
              strokeWidth={2}
              connectNulls
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export function FareAnalytics({
  fares,
  initialVehicle,
}: {
  fares: FareRate[]
  initialVehicle?: VehicleType
}) {
  const availableTypes = useMemo(
    () => VEHICLE_TYPES.filter((type) => fares.some((fare) => fare.vehicle_type === type.value)),
    [fares],
  )
  const [vehicle, setVehicle] = useState<VehicleType>(
    initialVehicle ?? availableTypes[0]?.value ?? "tricycle",
  )
  const [metric, setMetric] = useState<Metric>("at5")

  const activeMetric = METRICS.find((m) => m.value === metric) ?? METRICS[0]

  // Every vehicle type in one chart so the macro trend is visible.
  const typeSeries = useMemo(() => availableTypes.map((type) => type.label), [availableTypes])
  const typeTrend = useMemo(
    () => buildTrend(fares, typeSeries, (fare) => vehicleLabel(fare.vehicle_type), metric),
    [fares, typeSeries, metric],
  )

  // Tabs compare every published variant of the selected vehicle type.
  const vehicleRows = useMemo(
    () => fares.filter((fare) => fare.vehicle_type === vehicle),
    [fares, vehicle],
  )
  const variantSeries = useMemo(
    () => Array.from(new Set(vehicleRows.map((fare) => fare.variant))).sort(),
    [vehicleRows],
  )
  const variantTrend = useMemo(
    () => buildTrend(vehicleRows, variantSeries, (fare) => fare.variant, metric),
    [vehicleRows, variantSeries, metric],
  )

  const latestNote = vehicleRows.length > 0
    ? `${variantSeries.length} ${variantSeries.length === 1 ? "rate" : "rates"} for ${vehicleLabel(vehicle)}`
    : `No ${vehicleLabel(vehicle)} rates yet`

  if (fares.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-outline-variant bg-surface-container p-8 text-center">
        <p className="text-sm text-on-surface-variant">
          No approved fare data yet. Approved contributions will appear here automatically.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="rounded-card border border-outline-variant/40 bg-surface-container-low p-4 shadow-elevation-1">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-widest text-on-surface-variant">
              Compare vehicle
            </p>
            <div role="tablist" aria-label="Vehicle type" className="mt-2 flex flex-wrap gap-2">
              {availableTypes.map((type) => {
                const active = type.value === vehicle
                return (
                  <button
                    key={type.value}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setVehicle(type.value)}
                    className={`inline-flex h-9 items-center rounded-full px-4 text-sm font-medium transition-colors ${
                      active
                        ? "bg-primary text-on-primary shadow-elevation-1"
                        : "border border-outline-variant bg-surface text-on-surface hover:bg-surface-container"
                    }`}
                  >
                    {type.label}
                  </button>
                )
              })}
            </div>
            <p className="mt-2 text-xs text-on-surface-variant">{latestNote}</p>
          </div>
          <div className="w-full sm:w-64">
            <label htmlFor="analytics-metric" className="text-xs font-medium uppercase tracking-widest text-on-surface-variant">
              Metric
            </label>
            <select
              id="analytics-metric"
              value={metric}
              onChange={(e) => setMetric(e.target.value as Metric)}
              className="mt-1.5 w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              {METRICS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs leading-relaxed text-on-surface-variant">{activeMetric.hint}</p>
          </div>
        </div>
      </div>

      <div className="rounded-card border border-outline-variant/40 bg-surface-container-low p-4 shadow-elevation-1 sm:p-6">
        <h2 className="text-sm font-semibold text-on-surface">
          Historical {activeMetric.label.toLowerCase()} by {vehicleLabel(vehicle).toLowerCase()} rate
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
          Each line is one {vehicleLabel(vehicle).toLowerCase()} variant, plotted across its effectivity dates.
          {variantSeries.length > 1
            ? " Use the tab above to compare another vehicle type."
            : " Only one published rate exists for this vehicle type so far."}
        </p>
        <TrendChart
          data={variantTrend}
          seriesKeys={variantSeries}
          emptyText={`No approved ${vehicleLabel(vehicle).toLowerCase()} rates yet.`}
        />
      </div>

      <div className="rounded-card border border-outline-variant/40 bg-surface-container-low p-4 shadow-elevation-1 sm:p-6">
        <h2 className="text-sm font-semibold text-on-surface">Fare-rate trend across vehicle types</h2>
        <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
          One line per vehicle type, following its lowest published {activeMetric.label.toLowerCase()} in each
          month. Use this to see which modes moved and when.
        </p>
        <TrendChart
          data={typeTrend}
          seriesKeys={typeSeries}
          emptyText="No approved fare data yet."
        />
      </div>
    </div>
  )
}
