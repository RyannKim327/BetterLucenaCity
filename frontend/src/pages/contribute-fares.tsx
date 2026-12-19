import { useState } from "react";
import { Link, Navigate } from "react-router";
import { ArrowLeft, Loader2, ReceiptText } from "lucide-react";
import { api, isLoggedIn } from "@/lib/api";
import { useLocale } from "@/components/theme/locale-provider";

const VEHICLES = [
  { value: "tricycle", label: "Tricycle" },
  { value: "jeepney", label: "Jeepney" },
  { value: "bus", label: "Bus" },
  { value: "uv_express", label: "UV Express" },
  { value: "taxi", label: "Taxi" },
  { value: "tnvs", label: "TNVS (Grab, Joyride, etc.)" },
];

export default function ContributeFaresPage() {
  const { t } = useLocale();
  const loggedIn = isLoggedIn();
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [vehicleType, setVehicleType] = useState("tricycle");
  const [variant, setVariant] = useState("");
  const [locality, setLocality] = useState("Lucena City");
  const [baseFare, setBaseFare] = useState("20");
  const [baseKm, setBaseKm] = useState("2");
  const [perKm, setPerKm] = useState("5");
  const [applyDiscount, setApplyDiscount] = useState(true);
  const [discountedBase, setDiscountedBase] = useState("");
  const [discountedPerKm, setDiscountedPerKm] = useState("");
  const [effectiveMonth, setEffectiveMonth] = useState("");
  const [ordinance, setOrdinance] = useState("");
  const [notes, setNotes] = useState("");
  const [dataSource, setDataSource] = useState("");
  const [consent, setConsent] = useState(false);

  const input =
    "mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";

  if (!loggedIn) return <Navigate to="/contributors" replace />;

  const computedBase = applyDiscount
    ? String((Math.round(Number(baseFare) * 0.8 * 4) / 4) || "")
    : discountedBase;
  const computedPerKm = applyDiscount
    ? String((Math.round(Number(perKm) * 0.8 * 100) / 100) || "")
    : discountedPerKm;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg("");
    if (!variant.trim() || !effectiveMonth) {
      setStatus("error");
      setErrorMsg("Variant / class and effective month are required.");
      return;
    }
    if (!Number(baseFare) && !Number(perKm)) {
      setStatus("error");
      setErrorMsg("Provide a base fare or a per-kilometer rate.");
      return;
    }
    const urls = dataSource
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const bad = urls.find((u) => !/^https?:\/\/.+/i.test(u));
    if (bad) {
      setStatus("error");
      setErrorMsg(`Invalid reference URL: ${bad}`);
      return;
    }
    if (!consent) {
      setStatus("error");
      setErrorMsg("Please confirm the source/validity checkbox.");
      return;
    }
    setStatus("submitting");
    try {
      await api.post("/api/contribute/fares", {
        vehicle_type: vehicleType,
        variant: variant.trim(),
        locality: locality.trim() || "Lucena City",
        base_fare: Number(baseFare) || 0,
        base_km: Number(baseKm) || 0,
        per_km: Number(perKm) || 0,
        discounted_base_fare: Number(computedBase) || 0,
        discounted_per_km: Number(computedPerKm) || 0,
        effective_month: effectiveMonth,
        ordinance: ordinance.trim(),
        notes: notes.trim(),
        data_source: urls,
      });
      setStatus("success");
    } catch (err: unknown) {
      setStatus("error");
      setErrorMsg(
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
          (err instanceof Error ? err.message : "Failed to submit fare rate."),
      );
    }
  }

  return (
    <div className="bg-background">
      <div className="mx-auto max-w-3xl px-4 py-16">
        <Link
          to="/contribute"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("home") === "Home" ? "Back to contribute" : t("home")}
        </Link>

        <header className="mt-8">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">
            Community contribution
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Transport fare rate
          </h1>
          <p className="mt-4 text-muted">
            Submit a fare matrix from an ordinance or LTFRB order. It stays{" "}
            <span className="font-medium text-foreground">hidden until approved in discussion</span>.
          </p>
        </header>

        <div className="mt-8 rounded-xl border border-border bg-surface p-6">
          {status === "success" ? (
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
              <p className="font-medium text-foreground">Submitted for validation</p>
              <p className="mt-1 text-sm text-muted">
                Saved as pending and a discussion thread was created. It will be public only
                after approval.
              </p>
              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-white"
                >
                  Submit another
                </button>
                <Link
                  to="/contribute"
                  className="inline-flex h-10 items-center rounded-lg border border-border px-4 text-sm font-medium text-foreground"
                >
                  Back
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-foreground">
                    Vehicle type <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                    className={input}
                  >
                    {VEHICLES.map((v) => (
                      <option key={v.value} value={v.value}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground">
                    Variant / class <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={variant}
                    onChange={(e) => setVariant(e.target.value)}
                    required
                    maxLength={80}
                    className={input}
                    placeholder="e.g., Regular, City Aircon"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground">Locality</label>
                  <input
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    className={input}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground">
                    Effective month <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="month"
                    value={effectiveMonth}
                    onChange={(e) => setEffectiveMonth(e.target.value)}
                    required
                    className={input}
                  />
                </div>
              </div>

              <fieldset className="rounded-lg border border-border bg-background p-4">
                <legend className="px-1 text-sm font-medium text-foreground">Fare structure</legend>
                <div className="mt-3 grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-sm font-medium text-foreground">
                      Base fare (₱)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.25"
                      value={baseFare}
                      onChange={(e) => setBaseFare(e.target.value)}
                      className={input}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground">
                      Covered distance (km)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={baseKm}
                      onChange={(e) => setBaseKm(e.target.value)}
                      className={input}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground">
                      Rate per succeeding km (₱)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={perKm}
                      onChange={(e) => setPerKm(e.target.value)}
                      className={input}
                    />
                  </div>
                </div>
                <p className="mt-2 text-xs text-muted">
                  Example: ₱20 for the first 2 km + ₱5/km means base fare 20, distance 2, per km 5.
                </p>
                <label className="mt-4 flex items-start gap-2 text-sm text-foreground">
                  <input
                    type="checkbox"
                    checked={applyDiscount}
                    onChange={(e) => setApplyDiscount(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>Apply the 20% student / senior / PWD discount automatically.</span>
                </label>
                {applyDiscount ? (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg bg-surface px-3 py-2">
                      <p className="text-xs uppercase tracking-wide text-muted">Discounted minimum</p>
                      <p className="text-sm font-medium text-foreground">₱{computedBase || "0"}</p>
                    </div>
                    <div className="rounded-lg bg-surface px-3 py-2">
                      <p className="text-xs uppercase tracking-wide text-muted">Discounted per km</p>
                      <p className="text-sm font-medium text-foreground">₱{computedPerKm || "0"}</p>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-foreground">
                        Discounted minimum (₱)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.25"
                        value={discountedBase}
                        onChange={(e) => setDiscountedBase(e.target.value)}
                        className={input}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground">
                        Discounted per km (₱)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={discountedPerKm}
                        onChange={(e) => setDiscountedPerKm(e.target.value)}
                        className={input}
                      />
                    </div>
                  </div>
                )}
              </fieldset>

              <div>
                <label className="block text-sm font-medium text-foreground">
                  Ordinance / fare order
                </label>
                <input
                  value={ordinance}
                  onChange={(e) => setOrdinance(e.target.value)}
                  maxLength={200}
                  className={input}
                  placeholder="e.g., City Ordinance No. 2914, Series of 2025"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground">Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  maxLength={1000}
                  className={input}
                  placeholder="Conditions, exemptions, or reminders about the fare matrix."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground">Reference links</label>
                <input
                  value={dataSource}
                  onChange={(e) => setDataSource(e.target.value)}
                  className={input}
                  placeholder="https://..., https://..."
                />
                <p className="mt-1.5 text-xs text-muted">
                  Link to the ordinance, LTFRB matrix, or official post for validation. Separate
                  multiple URLs with commas.
                </p>
              </div>

              <label className="flex items-start gap-3 rounded-lg border border-border bg-background px-3 py-3 text-sm text-muted">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  required
                  className="mt-0.5 h-4 w-4 rounded border-border"
                />
                <span>
                  I confirm this fare is <span className="font-medium text-foreground">accurate and has a reliable source</span>{" "}
                  for public validation.
                </span>
              </label>

              {status === "error" && (
                <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{errorMsg}</p>
              )}
              <button
                type="submit"
                disabled={status === "submitting"}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-medium text-white hover:opacity-90 disabled:opacity-70"
              >
                {status === "submitting" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Submitting...
                  </>
                ) : (
                  <>
                    <ReceiptText className="h-4 w-4" aria-hidden /> Submit fare rate for discussion
                  </>
                )}
              </button>
              <p className="text-xs text-muted">Pending until approved in discussion.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
