import { PageHeader } from "@/components/layout/page-header";
import { FareRateForm } from "@/components/contribute/fare-rate-form";
import { getTransportFares } from "@/lib/data/fares";
import { createClient } from "@/lib/supabase/server";

export default async function ContributingFares() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const fares = await getTransportFares();

  return (
    <div>
      <PageHeader
        eyebrow="Pamasahe · Fares"
        title="Contribute · Transport fare"
        description="Isumite ang minimum fare, per-kilometer rate, at discount para sa tricycle, jeepney, bus, o iba pang pampublikong sasakyan. Pending muna ito hanggang ma-validate ng Validator."
      />
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <FareRateForm userEmail={user.email ?? ""} fares={fares} />
      </section>
    </div>
  );
}
