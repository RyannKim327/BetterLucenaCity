import { Link } from "react-router";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { useLocale } from "@/components/theme/locale-provider";

export default function FDPPage() {
  const { t } = useLocale();
  return (
    <div className="bg-background">
      <div className="mx-auto max-w-4xl px-4 py-16">
        <Link to="/transparency" className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden />{t("transparency")}
        </Link>

        <header className="mt-8">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">Full Disclosure Policy</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Full Disclosure Policy (FDP)</h1>
          <p className="mt-4 max-w-3xl text-muted">
            The DILG Full Disclosure Policy requires local government units to post key budget, procurement, and financial documents in conspicuous places and online, so citizens can see how public funds are planned and spent.
          </p>
        </header>

        <div className="mt-10 space-y-6">
          <section className="rounded-xl border border-border bg-surface p-6">
            <h2 className="text-lg font-semibold text-foreground">What the FDP requires</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted">
              <li>Posting of annual budget, statement of receipts and expenditures, and other fiscal documents.</li>
              <li>Public disclosure of procurement/bidding notices, awards, and project implementation status.</li>
              <li>Posting of special purpose fund utilization and 20% component of the Internal Revenue Allotment (development fund).</li>
              <li>Accessible disclosure through bulletin boards, public places, and official websites.</li>
            </ul>
          </section>

          <section className="rounded-xl border border-border bg-surface p-6">
            <h2 className="text-lg font-semibold text-foreground">How this portal supports FDP</h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              BetterLucena.org surfaces public budget and project information in a citizen-friendly format. For official, certified copies of FDP documents, refer to the City Government of Lucena's official channels and the DILG FDP portal.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href="https://fdpp.dilg.gov.ph/" target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:border-primary/40 hover:text-primary">
                <ExternalLink className="h-4 w-4" aria-hidden /> DILG FDP Portal
              </a>
              <Link to="/transparency" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">
                View transparency data
              </Link>
            </div>
          </section>

          <p className="text-xs text-muted">
            Note: This is a community-run summary for public awareness. It is not an official government publication.
          </p>
        </div>
      </div>
    </div>
  );
}
