import { Link, Navigate } from "react-router";
import {
  ArrowLeft,
  Briefcase,
  FileBarChart,
  MapPin,
  Megaphone,
  MessageSquareText,
  Phone,
  ReceiptText,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { useLocale } from "@/components/theme/locale-provider";
import { getSessionRole, isLoggedIn } from "@/lib/api";

const sections = [
  {
    href: "/contribute/announcement",
    title: "Announcements",
    description:
      "Submit a public advisory or notice (with source). Saved as pending until approved in discussion.",
    icon: Megaphone,
  },
  {
    href: "/contribute/issue?category=Contacts%20%26%20Hotlines",
    title: "Contacts & hotlines",
    description: "Report missing or outdated hotlines and office contact details (with a source).",
    icon: Phone,
  },
  {
    href: "/contribute/issue?category=City%20Services",
    title: "City services",
    description: "Suggest updates to service requirements, fees, and office procedures.",
    icon: Briefcase,
  },
  {
    href: "/contribute/transparency",
    title: "Transparency data",
    description: "Share budget, procurement, or project datasets with verifiable references.",
    icon: FileBarChart,
  },
  {
    href: "/contribute/ordinance",
    title: "Ordinances & legal",
    description: "Report ordinance/resolution details with document references.",
    icon: Scale,
  },
  {
    href: "/contribute/evacuation",
    title: "Evacuation locator",
    description: "Provide evacuation center locations and supporting details.",
    icon: MapPin,
  },
  {
    href: "/contribute/fares",
    title: "Transport fares",
    description: "Submit fare updates backed by an ordinance or LTFRB order.",
    icon: ReceiptText,
  },
  {
    href: "/contribute/issue",
    title: "Other issues & suggestions",
    description:
      "Corrections, verifications, or anything else that needs review - all through a web form.",
    icon: MessageSquareText,
  },
  {
    href: "/report",
    title: "Submit a report",
    description:
      "Reports are public and open to everyone - no account needed to flag an issue.",
    icon: ShieldCheck,
  },
];

const ROLE_LABELS: Record<string, string> = {
  head_maintainer: "Head Maintainer",
  maintainer: "Maintainer",
  data_validator: "Data Validator",
  data_controller: "Data Controller",
  data_collector: "Data Collaborator",
  data_collaborator: "Data Collaborator",
  tester: "Tester",
};

type Shortcut = { label: string; description: string; href: string; external?: boolean };

const ROLE_SHORTCUTS: Record<string, Shortcut[]> = {
  head_maintainer: [
    {
      label: "Review public reports",
      description: "See what the community has reported and flagged.",
      href: "/report",
    },
    {
      label: "Review submissions",
      description: "Help validate and review community submissions.",
      href: "/contribute",
    },
  ],
  maintainer: [
    {
      label: "Review public reports",
      description: "See what the community has reported and flagged.",
      href: "/report",
    },
    {
      label: "Review submissions",
      description: "Help validate and review community submissions.",
      href: "/contribute",
    },
  ],
  data_validator: [
    {
      label: "Verify data",
      description: "Cross-check submitted info against reliable public sources.",
      href: "/contribute/issue?category=Data%20Verification%20%2F%20Correction",
    },
    {
      label: "Report an issue",
      description: "Flag incorrect or misleading information.",
      href: "/report",
    },
  ],
  data_controller: [
    {
      label: "Submit / validate data",
      description: "Share or validate public information with sources.",
      href: "/contribute/transparency",
    },
    {
      label: "Report an issue",
      description: "Flag incorrect or misleading information.",
      href: "/report",
    },
  ],
  data_collector: [
    {
      label: "Submit data",
      description: "Share verified public information and supporting documents.",
      href: "/contribute/transparency",
    },
    {
      label: "Report an issue",
      description: "Flag incorrect or misleading information.",
      href: "/report",
    },
  ],
  data_collaborator: [
    {
      label: "Submit data",
      description: "Share verified public information and supporting documents.",
      href: "/contribute/issue",
    },
    {
      label: "Report an issue",
      description: "Flag incorrect or misleading information.",
      href: "/report",
    },
  ],
  tester: [
    {
      label: "Report findings",
      description: "Report bugs, data issues, and usability problems.",
      href: "/report",
    },
    {
      label: "Follow contributions",
      description: "See the available contribution forms.",
      href: "/contribute",
    },
  ],
};

const DEFAULT_SHORTCUTS: Shortcut[] = [
  {
    label: "Submit data / issue",
    description: "Share verified public information with supporting sources.",
    href: "/contribute/issue",
  },
  {
    label: "Submit a report",
    description: "Reports are public and open to everyone.",
    href: "/report",
  },
];

export default function ContributePage() {
  const { t } = useLocale();
  const loggedIn = isLoggedIn();
  const role = getSessionRole();

  if (!loggedIn) {
    return <Navigate to="/contributors" replace />;
  }

  const roleLabel = role ? (ROLE_LABELS[role] ?? "Contributor") : "Signed-in contributor";
  const shortcuts = (role && ROLE_SHORTCUTS[role]) || DEFAULT_SHORTCUTS;

  return (
    <div className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <Link
          to="/contributors"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("home") === "Home" ? "Back to contributors" : t("home")}
        </Link>

        <header className="mt-8">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">Community</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Contribute
          </h1>
          <p className="mt-4 max-w-3xl text-muted">
            You&apos;re signed in. Choose how you want to help keep Lucena&apos;s public
            information accurate and open. Submit only verifiable information with a reliable
            source.
          </p>

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
            <div className="text-sm">
              <p className="font-medium text-foreground">Signed in as {roleLabel}</p>
              <p className="mt-1 text-muted">
                Every submission below goes through a discussion before it becomes public. Reports
                are the exception - anyone can submit one and they are public right away.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-sm font-semibold text-foreground">Your role shortcuts</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {shortcuts.map((s) => (
                <Link
                  key={s.label}
                  to={s.href}
                  target={s.external ? "_blank" : undefined}
                  rel={s.external ? "noreferrer noopener" : undefined}
                  className="rounded-lg border border-border bg-surface p-4 transition hover:border-primary/40"
                >
                  <p className="text-sm font-medium text-foreground">{s.label}</p>
                  <p className="mt-1 text-sm text-muted">{s.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </header>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <Link
                key={section.title}
                to={section.href}
                className="group flex flex-col rounded-xl border border-border bg-surface p-5 transition hover:border-primary/40 hover:shadow-sm"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" aria-hidden />
                </div>
                <h2 className="mt-4 text-base font-semibold text-foreground group-hover:text-primary">
                  {section.title}
                </h2>
                <p className="mt-2 flex-1 text-sm text-muted">{section.description}</p>
                <span className="mt-4 text-sm font-medium text-primary">Go</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
