import { createClient } from "@/lib/supabase/server"
import { NextResponse, NextRequest } from "next/server"
import { VEHICLE_TYPES, vehicleLabel, type VehicleType } from "@/types/fare"

export const dynamic = "force-dynamic"

const VEHICLE_VALUES = VEHICLE_TYPES.map((v) => v.value)

function parseDataSource(input: unknown): { urls: string[]; error?: string } {
  if (input == null || input === "") return { urls: [] }
  let arr: string[] = []
  if (Array.isArray(input)) arr = input.map((v) => String(v).trim()).filter(Boolean)
  else if (typeof input === "string") arr = input.split(",").map((s) => s.trim()).filter(Boolean)
  else return { urls: [], error: "Invalid data_source format" }
  const deduped: string[] = []
  for (const u of arr) if (!deduped.includes(u)) deduped.push(u)
  const invalid = deduped.filter((u) => !/^https?:\/\/.+/.test(u) || (() => {
    try {
      const x = new URL(u)
      return x.protocol !== "http:" && x.protocol !== "https:"
    } catch {
      return true
    }
  })())
  if (invalid.length > 0) return { urls: [], error: `Invalid URL(s): ${invalid.join(", ")}` }
  return { urls: deduped }
}

function parseAmount(value: unknown, field: string): { value: number; error?: string } {
  if (value === "" || value == null) return { value: 0 }
  const num = typeof value === "string" ? Number(value.replace(/,/g, "")) : Number(value)
  if (!Number.isFinite(num) || num < 0) return { value: 0, error: `${field} must be a non-negative number` }
  return { value: Math.round(num * 100) / 100 }
}

function parseMonth(value: unknown): { value: string | null; error?: string } {
  const raw = String(value ?? "").trim()
  if (/^\d{4}-\d{2}$/.test(raw)) return { value: `${raw}-01` }
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const date = new Date(`${raw}T00:00:00`)
    if (Number.isNaN(date.getTime())) return { value: null, error: "Invalid effective month" }
    return { value: raw }
  }
  return { value: null, error: "effective_month must be YYYY-MM or YYYY-MM-DD" }
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "You must be signed in" }, { status: 401 })

  const { default: CheckPermission } = await import("@/lib/roles")
  const allowed = await CheckPermission(user.id, "contribute")
  if (!allowed) return NextResponse.json({ error: "Unauthorized — contribute permission required" }, { status: 403 })

  let body: {
    vehicle_type?: string
    variant?: string
    locality?: string
    base_fare?: unknown
    base_km?: unknown
    per_km?: unknown
    discounted_base_fare?: unknown
    discounted_per_km?: unknown
    effective_month?: string
    ordinance?: string
    notes?: string
    data_source?: string | string[]
  }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const vehicleType = (body.vehicle_type ?? "").trim()
  if (!VEHICLE_VALUES.includes(vehicleType as VehicleType)) {
    return NextResponse.json({ error: "vehicle_type must be one of: " + VEHICLE_VALUES.join(", ") }, { status: 400 })
  }

  const variant = (body.variant ?? "").trim()
  if (!variant) return NextResponse.json({ error: "variant is required" }, { status: 400 })

  const locality = (body.locality ?? "").trim() || "Lucena City"
  const month = parseMonth(body.effective_month)
  if (month.error || !month.value) return NextResponse.json({ error: month.error }, { status: 400 })

  const baseFare = parseAmount(body.base_fare, "base_fare")
  const baseKm = parseAmount(body.base_km, "base_km")
  const perKm = parseAmount(body.per_km, "per_km")
  const discountedBase = parseAmount(body.discounted_base_fare, "discounted_base_fare")
  const discountedPerKm = parseAmount(body.discounted_per_km, "discounted_per_km")
  const amountError = [baseFare, baseKm, perKm, discountedBase, discountedPerKm].find((r) => r.error)?.error
  if (amountError) return NextResponse.json({ error: amountError }, { status: 400 })

  if (baseFare.value === 0 && perKm.value === 0) {
    return NextResponse.json({ error: "Provide a base fare, a per-kilometer rate, or both" }, { status: 400 })
  }
  if (discountedBase.value > baseFare.value || discountedPerKm.value > perKm.value) {
    return NextResponse.json({ error: "Discounted rates cannot be higher than the regular rates" }, { status: 400 })
  }

  const { urls: dataSource, error: dsError } = parseDataSource(body.data_source)
  if (dsError) return NextResponse.json({ error: dsError }, { status: 400 })

  const { data: inserted, error } = await supabase
    .from("transport_fares")
    .insert({
      vehicle_type: vehicleType,
      variant,
      locality,
      base_fare: baseFare.value,
      base_km: baseKm.value,
      per_km: perKm.value,
      discounted_base_fare: discountedBase.value,
      discounted_per_km: discountedPerKm.value,
      effective_month: month.value,
      ordinance: (body.ordinance ?? "").trim() || null,
      notes: (body.notes ?? "").trim() || null,
      submitted_by: user.id,
      data_source: dataSource,
    } as never)
    .select("id")
    .single()

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "May fare record na para sa vehicle type, variant, locality, at buwan na ito. I-edit ang existing record o pumili ng ibang effectivity month." },
        { status: 409 },
      )
    }
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  try {
    const { default: CreateDiscussion } = await import("@/lib/supabase/create-discussion")
    const discussionId = await CreateDiscussion({
      title: `Transport fare: ${vehicleLabel(vehicleType)} — ${variant} (${month.value.slice(0, 7)})`,
      content: `Bagong fare rate submission:\n\n- Vehicle type: ${vehicleLabel(vehicleType)}\n- Variant: ${variant}\n- Locality: ${locality}\n- Base fare: ₱${baseFare.value.toFixed(2)}${baseKm.value ? ` for the first ${baseKm.value} km` : ""}\n- Per kilometer: ₱${perKm.value.toFixed(2)}\n- Discounted base fare: ₱${discountedBase.value.toFixed(2)}\n- Discounted per kilometer: ₱${discountedPerKm.value.toFixed(2)}\n- Effective: ${month.value}\n- Ordinance / basis: ${(body.ordinance ?? "").trim() || "not stated"}\n\nPaki-validate ang rate laban sa ordinance o LTFRB fare matrix bago i-approve.`,
      data_source: dataSource,
      reference_uuid: inserted.id as string,
      user_id: user.id,
      type: "transport_fares",
    })
    return NextResponse.json({ message: "Fare rate submitted for validation", id: inserted.id, discussionId }, { status: 201 })
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Failed to create discussion"
    return NextResponse.json({ error: msg, id: inserted.id }, { status: 201 })
  }
}
