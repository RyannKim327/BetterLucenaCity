"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ReceiptText } from "lucide-react";
import { Card } from "@/components/ui/card";
import { DataSourceInput } from "@/components/ui/data-source-input";
import { VEHICLE_TYPES, type FareRate, type VehicleType } from "@/types/fare";

type Status = "idle" | "submitting" | "success" | "error";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-outline-variant bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30";
const labelClass = "text-sm font-medium text-on-surface";
const hintClass = "text-xs leading-relaxed text-on-surface-variant";

export function FareRateForm({
  userEmail,
  fares,
}: {
  userEmail: string;
  fares: FareRate[];
}) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [dataSource, setDataSource] = useState<string[]>([]);
  const [vehicleType, setVehicleType] = useState<VehicleType>("tricycle");
  const [baseFare, setBaseFare] = useState("20");
  const [baseKm, setBaseKm] = useState("2");
  const [perKm, setPerKm] = useState("5");
  const [applyDiscount, setApplyDiscount] = useState(true);

  const variantOptions = useMemo(() => {
    const seen = new Set<string>();
    for (const fare of fares) {
      if (fare.vehicle_type === vehicleType) seen.add(fare.variant);
    }
    return Array.from(seen).sort();
  }, [fares, vehicleType]);

  const discountedBase = applyDiscount ? String(Math.round(Number(baseFare) * 0.8 * 4) / 4 || "") : "";
  const discountedPerKm = applyDiscount ? String(Math.round(Number(perKm) * 0.8 * 100) / 100 || "") : "";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const variant = String(data.get("variant") ?? "").trim();
    const effectiveMonth = String(data.get("effective_month") ?? "").trim();

    setErrorMsg("");
    if (!variant || !effectiveMonth) {
      setStatus("error");
      setErrorMsg("Kailangan ang variant at ang effectivity month bago magsumite.");
      return;
    }
    if (!Number(baseFare) && !Number(perKm)) {
      setStatus("error");
      setErrorMsg("Maglagay ng base fare o per-kilometer rate.");
      return;
    }

    setStatus("submitting");
    try {
      const res = await fetch("/api/fares", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicle_type: vehicleType,
          variant,
          locality: String(data.get("locality") ?? "").trim() || "Lucena City",
          base_fare: baseFare,
          base_km: baseKm,
          per_km: perKm,
          discounted_base_fare: applyDiscount ? discountedBase : String(data.get("discounted_base_fare") ?? "0"),
          discounted_per_km: applyDiscount ? discountedPerKm : String(data.get("discounted_per_km") ?? "0"),
          effective_month: effectiveMonth,
          ordinance: String(data.get("ordinance") ?? "").trim(),
          notes: String(data.get("notes") ?? "").trim(),
          data_source: dataSource,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? "Failed to submit fare rate.");

      form.reset();
      setDataSource([]);
      setStatus("success");
      router.push(body.discussionId ? `/discussion/${body.discussionId}` : "/discussion");
    } catch (error) {
      setStatus("error");
      setErrorMsg(error instanceof Error ? error.message : "Failed to submit fare rate.");
    }
  }

  if (status === "success") {
    return (
      <Card className="mx-auto max-w-3xl">
        <div className="flex items-center gap-3">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <p className="text-sm font-medium">Uploading… Redirecting to discussion</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-3xl">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">Transport fare rate</h2>
        <p className={`mt-1 ${hintClass}`}>
          Isumite ang fare matrix mula sa ordinance o LTFRB memorandum. Pending muna ito hanggang
          ma-validate ng Validator bago lumabas sa public fares page.
        </p>
        <p className={`mt-1 ${hintClass}`}>Submitting as {userEmail || "signed-in contributor"}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="vehicle_type" className={labelClass}>
              Vehicle type <span className="text-secondary">*</span>
            </label>
            <select
              id="vehicle_type"
              name="vehicle_type"
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value as VehicleType)}
              className={fieldClass}
            >
              {VEHICLE_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="variant" className={labelClass}>
              Variant / class <span className="text-secondary">*</span>
            </label>
            <input
              id="variant"
              name="variant"
              type="text"
              required
              maxLength={80}
              list="fare-variant-options"
              placeholder="Hal. Regular, Traditional, City Aircon"
              className={fieldClass}
            />
            <datalist id="fare-variant-options">
              {variantOptions.map((variant) => (
                <option key={variant} value={variant} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="locality" className={labelClass}>Locality</label>
            <input
              id="locality"
              name="locality"
              type="text"
              defaultValue="Lucena City"
              maxLength={120}
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="effective_month" className={labelClass}>
              Effective month <span className="text-secondary">*</span>
            </label>
            <input
              id="effective_month"
              name="effective_month"
              type="month"
              required
              className={fieldClass}
            />
          </div>
        </div>

        <fieldset className="rounded-xl border border-outline-variant/40 bg-surface-container-low p-4">
          <legend className="px-1 text-sm font-medium text-on-surface">Fare structure</legend>
          <div className="mt-3 grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="base_fare" className={labelClass}>Minimum / base fare (₱)</label>
              <input
                id="base_fare"
                name="base_fare"
                type="number"
                min="0"
                step="0.25"
                value={baseFare}
                onChange={(e) => setBaseFare(e.target.value)}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="base_km" className={labelClass}>Covered distance (km)</label>
              <input
                id="base_km"
                name="base_km"
                type="number"
                min="0"
                step="0.5"
                value={baseKm}
                onChange={(e) => setBaseKm(e.target.value)}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="per_km" className={labelClass}>Rate per succeeding km (₱)</label>
              <input
                id="per_km"
                name="per_km"
                type="number"
                min="0"
                step="0.01"
                value={perKm}
                onChange={(e) => setPerKm(e.target.value)}
                className={fieldClass}
              />
            </div>
          </div>
          <p className={`mt-2 ${hintClass}`}>
            Halimbawa: ₱20 for the first 2 km + ₱5/km → base fare 20, covered distance 2, rate per km 5.
          </p>

          <label className="mt-4 flex items-start gap-2 text-sm text-on-surface">
            <input
              type="checkbox"
              checked={applyDiscount}
              onChange={(e) => setApplyDiscount(e.target.checked)}
              className="mt-0.5"
            />
            <span>Apply the 20% student / senior / PWD discount automatically (LTFRB rounding)</span>
          </label>

          {applyDiscount ? (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-surface-container px-3 py-2">
                <p className="text-xs uppercase tracking-wide text-on-surface-variant">Discounted minimum</p>
                <p className="text-sm font-medium text-on-surface">₱{discountedBase || "0"}</p>
              </div>
              <div className="rounded-xl bg-surface-container px-3 py-2">
                <p className="text-xs uppercase tracking-wide text-on-surface-variant">Discounted per km</p>
                <p className="text-sm font-medium text-on-surface">₱{discountedPerKm || "0"}</p>
              </div>
            </div>
          ) : (
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="discounted_base_fare" className={labelClass}>Discounted minimum (₱)</label>
                <input id="discounted_base_fare" name="discounted_base_fare" type="number" min="0" step="0.25" className={fieldClass} />
              </div>
              <div>
                <label htmlFor="discounted_per_km" className={labelClass}>Discounted per km (₱)</label>
                <input id="discounted_per_km" name="discounted_per_km" type="number" min="0" step="0.01" className={fieldClass} />
              </div>
            </div>
          )}
        </fieldset>

        <div>
          <label htmlFor="ordinance" className={labelClass}>Ordinance / fare order</label>
          <input
            id="ordinance"
            name="ordinance"
            type="text"
            maxLength={200}
            placeholder="Hal. City Ordinance No. 2914, Series of 2025"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="notes" className={labelClass}>Notes (optional)</label>
          <textarea
            id="notes"
            name="notes"
            rows={3}
            maxLength={1000}
            placeholder="Kondisyon, exemptions, o paalala sa fare matrix"
            className={fieldClass}
          />
        </div>

        <DataSourceInput
          value={dataSource}
          onChange={setDataSource}
          label="Reference links"
          hint="Magdagdag ng link sa ordinance, LTFRB fare matrix, o opisyal na post para ma-verify ng validator."
        />

        <label className="flex items-start gap-2 text-xs leading-relaxed text-on-surface-variant">
          <input type="checkbox" name="consent" required className="mt-0.5" />
          <span>Pinatutunayan kong tama ang fare na ito at may sanggunian akong naisumite para sa pampublikong pagsusuri.</span>
        </label>

        {status === "error" && (
          <p className="rounded-xl bg-secondary-container/40 px-4 py-3 text-sm text-on-secondary-container">
            {errorMsg}
          </p>
        )}
        {status === "submitting" && (
          <p className="flex items-center gap-2 text-sm text-on-surface-variant">
            <Loader2 className="h-4 w-4 animate-spin" /> Gumagawa ng record at discussion thread…
          </p>
        )}

        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-on-primary shadow-elevation-1 hover:bg-primary/90 disabled:opacity-70"
        >
          {status === "submitting" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ReceiptText className="h-4 w-4" />
          )}
          Sumite ng fare rate
        </button>
      </form>
    </Card>
  );
}
