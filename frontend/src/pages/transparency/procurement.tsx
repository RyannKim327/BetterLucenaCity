import { Link } from "react-router";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { useLocale } from "@/components/theme/locale-provider";

export default function ProcurementPage() {
  const { t } = useLocale();
  return (
    <div className="bg-background">
      <div className="mx-auto max-w-4xl px-4 py-16">
        <Link to="/transparency" className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden />{t("transparency")}
        </Link>

        <header className="mt-8">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">Pagbili / Procurement</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Procurement</h1>
          <p className="mt-4 max-w-3xl text-muted">
            Public bidding notices, awarded contracts, and supplier information for Lucena City.
          </p>
        </header>

        <div className="mt-10 space-y-6">
          <section className="rounded-xl border border-border bg-surface p-6">
            <h2 className="text-lg font-semibold text-foreground">Official procurement sources</h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Procurement data is published through official government portals. Use the links below to view bidding opportunities, notices of award, and contract information.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href="https://www.philgeps.gov.ph/" target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:border-primary/40 hover:text-primary">
                <ExternalLink className="h-4 w-4" aria-hidden /> PhilGEPS
              </a>
              <a href="https://transparency.dpwh.gov.ph/" target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:border-primary/40 hover:text-primary">
                <ExternalLink className="h-4 w-4" aria-hidden /> DPWH Transparency Portal
              </a>
              <a href="https://lucenacity.gov.ph/" target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:border-primary/40 hover:text-primary">
                <ExternalLink className="h-4 w-4" aria-hidden /> Lucena City LGU
              </a>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-surface p-6">
            <h2 className="text-lg font-semibold text-foreground">What to look for</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted">
              <li>Invitation to Bid / Request for Quotation and posting dates</li>
              <li>Approved Budget for the Contract (ABC) and procurement mode</li>
              <li>Notice of Award, winning bidder, and contract amount</li>
              <li>Project delivery status and completion reports</li>
            </ul>
          </section>

          <p className="text-xs text-muted">
            This page links to official sources. A consolidated, searchable Lucena procurement feed can be added as structured data becomes available.
          </p>
        </div>
      </div>
    </div>
  );
}
