import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { AuthButtons } from "@/components/sections/auth-buttons";
import { createClient } from "@/lib/supabase/server";
import { ReactNode } from "react";
import CheckPermission, { getUserProfile } from "@/lib/roles";
import { RoleSelector, PendingApproval } from "@/components/contribute/role-selector";
import Forbidden from "@/app/forbidden";

interface ContributeInterface {
  children: ReactNode
}

export default async function ContributorContainer({ children }: ContributeInterface) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const profile = await getUserProfile(user.id);

    const displayName =
      (user.user_metadata?.username as string | undefined) ??
      (user.user_metadata?.user_name as string | undefined) ??
      (user.user_metadata?.full_name as string | undefined) ??
      (user.user_metadata?.name as string | undefined) ??
      user.email?.split("@")[0] ??
      "";

    // 1) user_type is null -> let them choose a role (approved stays false)
    if (!profile || !profile.user_type || profile.user_type.trim() === "") {
      return (
        <div>
          <PageHeader
            eyebrow="Pakikibahagi"
            title="Choose a role"
            description="Pick the role you want — your account will remain pending until a Maintainer reviews and approves you."
          />
          <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
            <RoleSelector email={user.email} displayName={displayName} />
            <p className="mt-6 text-center text-xs leading-relaxed text-on-surface-variant">
              After requesting a role, a Head Maintainer or Maintainer will review it. New accounts are kept pending by default so we can vet contributors before granting access.
            </p>
          </section>
        </div>
      );
    }

    // 2) has a role but not yet approved -> pending screen + allow re-select
    if (profile.approved !== true) {
      return (
        <div>
          <PageHeader
            eyebrow="Pakikibahagi"
            title="Pending approval"
            description="Your role request is awaiting review by a Maintainer."
          />
          <section className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
            <PendingApproval role={profile.user_type} email={user.email ?? undefined} />
            <RoleSelector email={user.email} displayName={displayName} />
            <p className="text-center text-xs leading-relaxed text-on-surface-variant">
              Changed your mind? Pick a different role above — you&apos;ll stay pending until re-approved.
            </p>
          </section>
        </div>
      );
    }

    // 3) approved contributor -> check permission for /contribute (contribute)
    const allowed = await CheckPermission(user?.id as string, "contribute");
    if (!allowed) return <Forbidden />
    return children;
  }

  return (
    <div>
      <PageHeader
        eyebrow="Pakikibahagi"
        title="Contribute"
        description="A section where the community may able to share information from their reliable sources."
      />
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr]">
        <Card>
          <h2 className="text-base font-semibold">Mag-sign in muna (Sign in first)</h2>
          <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
            To keep sources trustworthy, contributions are open to signed-in
            residents only. Continue with your Google or GitHub account — this
            creates your contributor profile and lets you request a{" "}
            <span className="font-medium text-on-surface">Data Collaborator</span>,{" "}
            <span className="font-medium text-on-surface">Data Validator</span>, or{" "}
            <span className="font-medium text-on-surface">Data Controller</span> role.
          </p>
            <p className="mt-2 text-xs leading-relaxed text-on-surface-variant">
            Privacy: you&apos;ll appear publicly by <span className="font-medium text-on-surface">username only</span> (opt in/out on{" "}
            <Link href="/contributors" className="font-medium text-primary hover:underline">
              /contributors
            </Link>
            ). Your email is never shown — it&apos;s used only for system notifications via the Head Maintainer&apos;s account; validators never email you directly.
          </p>
          <div className="mt-6">
            <AuthButtons
              redirectTo="/contribute"
              message="Choose a provider to continue."
            />
          </div>
          <p className="mt-4 text-xs leading-relaxed text-on-surface-variant">
            Want to be a Data Validator or Data Controller? You&apos;ll need proven research skills and a strictly non-partisan stance
            (see guidelines →). Note: Data Controllers cannot approve their own posted data/discussions. Ask a Maintainer after signing in. Harassment? Report privately at <span className="font-medium text-on-surface">/report</span> with proof — RA 11313.
          </p>
        </Card>

        <div className="space-y-6">
          <Card className="h-fit">
            <h2 className="text-base font-semibold">Mga paalala (Guidelines)</h2>
            <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
              Contributing is not just coding — you can <span className="font-medium text-on-surface">gather, verify, and validate</span> data for transparency.
            </p>
            <ul className="mt-3 space-y-3 text-sm leading-relaxed text-on-surface-variant">
              <li>• <span className="font-medium text-on-surface">Anyone welcome</span> — share reports, corrections, or documents.</li>
              <li>• Must be <span className="font-medium text-on-surface">valid &amp; from a reliable source</span>: lucena.gov.ph, City Hall postings, official LGU pages, DBM/DPWH/PSA/DILG, ordinances, FOI/COA reports.</li>
              <li>• <span className="font-medium text-on-surface">Include supporting documents</span> whenever possible: link to PDF/ordinance, photo/scan with date &amp; venue, post URL, or reference no. + issuing office.</li>
              <li>• Keep details factual, non-partisan, free of opinions; redact sensitive personal data.</li>
              <li>• <span className="font-medium text-on-surface">Corrections &amp; large datasets → 3-way discussion</span> on the website between the Source (you), the Data Validator/Controller, and the Head Maintainer (admin) before publication.</li>
            </ul>
          </Card>

          <Card className="h-fit border-primary/20 bg-primary-container/20">
            <h2 className="text-sm font-semibold">Data Collaborators, Validators &amp; Controllers — requirements</h2>
            <ul className="mt-2 space-y-2 text-xs leading-relaxed text-on-surface-variant">
              <li>• <span className="font-medium text-on-surface">Strictly non-partisan (all roles)</span> — cannot selectively gather, approve, or hide data to favor a political party, family, or candidate. All verifiable public-interest data is treated equally — whether it praises or criticizes any administration.</li>
              <li>• <span className="font-medium text-on-surface">Research knowledge required for Validators/Controllers (encouraged for Collaborators)</span> — must know how to trace primary sources, check reference numbers/seals/dates, and cross-reference to prevent false information.</li>
              <li>• <span className="font-medium text-on-surface">Data Controller safeguard</span> — can collect and validate, but cannot approve their own posted data/discussions. A Maintainer or Head Maintainer must approve their own posts.</li>
              <li>• Discuss directly with the Source in-thread for corrections &amp; large datasets; the Head Maintainer is the final arbiter.</li>
              <li>• Disclose conflicts of interest and recuse when you are the author/subject of a report.</li>
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-on-surface-variant">
              See <span className="font-medium">CONTRIBUTING.md → Data Validator/Controller requirements</span> for full criteria.
            </p>
          </Card>
        </div>
      </section>
    </div>
  );
}
