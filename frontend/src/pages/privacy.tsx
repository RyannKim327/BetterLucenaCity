import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import Card from "@/components/ui/card";
import { useLocale } from "@/components/theme/locale-provider";

const lastUpdated = "October 25, 2026";

const sections = [
  {
    title: "1. Who we are — Data controller",
    body: "BetterLucenaCity, part of the BetterGov.ph network, is a community-driven civic portal for Lucena City, Quezon. For data privacy purposes, the Head Maintainer team serves as the Personal Information Controller. Privacy contact: weryses19@gmail.com (include “PRIVACY” in the subject).",
  },
  {
    title: "2. Legal basis — RA 10173 (Data Privacy Act of 2012)",
    body: "We process personal data based on consent, legitimate purpose (operating a transparent, non-partisan civic portal), and compliance with legal obligations. We follow the principles of transparency, legitimate purpose, and proportionality — collecting only what is necessary.",
  },
  {
    title: "3. What information we collect",
    body: "Account and profile information from sign-in providers (email, username, optional name and photo, role and status, privacy preferences). Contributions, discussion threads, and reports you submit. Essential session cookies, locally stored theme preference, and offline cache. We do not collect advertising cookies, cross-site trackers, location tracking, marketing profiles, or sensitive personal data such as government IDs.",
  },
  {
    title: "4. How we use your information",
    body: "To verify identity and keep sessions secure; to attribute contributions for transparency while respecting visibility preferences; to send system notifications from the Head Maintainer; to moderate content and enforce the Code of Conduct; to manage roles and approvals; and to improve data accuracy by cross-referencing sources.",
  },
  {
    title: "5. Public vs private visibility",
    body: "Your username may appear on the contributors list only if you opt in, and your profile photo only if both public listing and photo visibility are enabled. Your email address is never displayed anywhere. Discussion threads and reports are visible only to you, the assigned validators, and head maintainers. We never convert private discussions into public GitHub issues.",
  },
  {
    title: "6. Cookies & device storage",
    body: "We use essential session cookies to keep you signed in and a locally stored theme preference. You can clear cookies and local storage in your browser settings. We do not use a consent banner because we do not set non-essential tracking cookies.",
  },
  {
    title: "7. Third-party services & data processors",
    body: "Supabase (secure database and authentication), Google / GitHub (sign-in providers), avatar image delivery, and government & civic data sources proxied through our servers. We do not sell data or share it with advertisers or data brokers.",
  },
  {
    title: "8. Storage, retention & security",
    body: "Data is stored in an encrypted cloud database, with server-only credentials, role-based access, automated safeguards against self-approval and privilege escalation, HTTPS in transit, and encryption at rest. Contributions and reports are retained for audit and provenance. You may request deletion at any time.",
  },
  {
    title: "9. Sharing & disclosure",
    body: "We do not sell personal data. We disclose it only to maintainers and assigned validators on a need-to-know basis, with your explicit consent or under lawful order, or to comply with Philippine law or a valid request from a government agency or the National Privacy Commission.",
  },
  {
    title: "10. Your rights under RA 10173",
    body: "You have the right to be informed, to access your data, to object to processing, to request erasure or blocking, to demand rectification, to data portability where applicable, to be indemnified for damages, and to file a complaint with the National Privacy Commission. Contact weryses19@gmail.com with “PRIVACY” in the subject.",
  },
  {
    title: "11. Children's privacy",
    body: "This portal is intended for general civic use. We do not knowingly collect personal data from children. If you believe a minor has provided personal data, contact us to request removal.",
  },
  {
    title: "12. Changes to this policy",
    body: "We may update this policy to reflect system or legal changes. Material changes will be noted by updating the “Last updated” date above. Continued use after an update constitutes acceptance of the revised policy.",
  },
  {
    title: "13. Contact & governing law",
    body: "Questions: weryses19@gmail.com (include “PRIVACY”). This policy is governed by the laws of the Republic of the Philippines, including RA 10173 and its Implementing Rules and Regulations, and related issuances of the National Privacy Commission.",
  },
];

export default function PrivacyPage() {
  const { t } = useLocale();
  return (
    <div className="bg-background">
      <PageHeader
        eyebrow={t("legal")}
        title={t("privacy")}
        description="Your privacy matters to us. This policy explains how Better Lucena City collects, uses, and protects your information, in compliance with the Data Privacy Act of 2012 (RA 10173)."
      />
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("home")}
        </Link>

        <Card className="mt-6 border-primary/20">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            At a glance
          </p>
          <h2 className="mt-1 text-sm font-semibold text-foreground">
            Privacy-first by design
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            You are identified publicly only by your username, and only if you choose to appear on
            the contributors list. Your email address is never displayed anywhere. Private
            submissions stay within a secure thread between you, the assigned Validator, and the
            Head Maintainer. We follow the principles of data minimization, confidentiality, and
            purpose limitation under RA 10173.
          </p>
          <p className="mt-3 text-xs text-muted">Last updated: {lastUpdated}</p>
        </Card>

        <div className="mt-4 space-y-4">
          {sections.map((section) => (
            <Card key={section.title}>
              <h2 className="text-base font-semibold text-foreground">{section.title}</h2>
              <p className="mt-2 text-sm leading-7 text-muted">{section.body}</p>
            </Card>
          ))}
        </div>

        <p className="mx-auto mt-6 max-w-3xl text-center text-xs leading-relaxed text-muted">
          For the authoritative legal source text, consult RA 10173 and issuances of the National
          Privacy Commission.
        </p>
      </section>
    </div>
  );
}
