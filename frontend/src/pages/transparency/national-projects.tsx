import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { useLocale } from "@/components/theme/locale-provider";
import { Shimmer, ShimmerCard } from "@/components/ui/shimmer";

type Project = {
  contractId?: string;
  id?: string;
  description?: string;
  project_description?: string;
  name?: string;
  budget?: number;
  contract_cost?: number;
  amount?: number;
  status?: string;
  project_status?: string;
  infraYear?: string | number;
  infra_year?: string | number;
  year?: string | number;
  location?: string;
  contractor?: string;
};

type Normalized = {
  id: string;
  description: string;
  budget: number;
  status: string;
  year: string;
  location: string;
};

function peso(n: number): string {
  if (n >= 1_000_000_000) return `₱${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `₱${(n / 1_000_000).toFixed(2)}M`;
  if (n > 0) return `₱${n.toLocaleString("en-PH")}`;
  return "—";
}

function normalize(p: Project, i: number): Normalized {
  return {
    id: String(p.contractId ?? p.id ?? i),
    description: String(p.description ?? p.project_description ?? p.name ?? "Untitled project"),
    budget: Number(p.budget ?? p.contract_cost ?? p.amount ?? 0),
    status: String(p.status ?? p.project_status ?? "Unknown"),
    year: String(p.infraYear ?? p.infra_year ?? p.year ?? "—"),
    location: String(p.location ?? "Lucena City"),
  };
}

export default function NationalProjectsPage() {
  const { t } = useLocale();
  const [projects, setProjects] = useState<Normalized[] | null>(null);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    let mounted = true;
    async function load() {
      // Try local proxy API first, then public DPWH endpoint
      const urls = [
        "/api/dpwh/projects?search=Lucena",
        "https://api.dpwh.gov.ph/api/v1/projects?search=Lucena&per_page=100",
      ];
      for (const url of urls) {
        try {
          const res = await fetch(url);
          if (!res.ok) continue;
          const data = await res.json();
          const list: Project[] = Array.isArray(data?.projects)
            ? data.projects
            : Array.isArray(data?.data)
              ? data.data
              : Array.isArray(data)
                ? data
                : [];
          if (list.length > 0 || data?.summary) {
            // also accept summary-only response by returning empty projects (handled)
            const normalized = list.map(normalize);
            // de-dupe
            const seen = new Set<string>();
            const uniq = normalized.filter((p) => {
              if (seen.has(p.id)) return false;
              seen.add(p.id);
              return true;
            });
            if (!mounted) return;
            setProjects(uniq);
            return;
          }
        } catch {
          /* try next */
        }
      }
      if (mounted) setProjects([]);
    }
    load();
    return () => { mounted = false; };
  }, []);

  const statuses = useMemo(() => {
    const s = new Set<string>();
    for (const p of projects ?? []) s.add(p.status);
    return ["all", ...Array.from(s)];
  }, [projects]);

  const filtered = useMemo(() => {
    if (!projects) return [];
    if (filter === "all") return projects;
    return projects.filter((p) => p.status === filter);
  }, [projects, filter]);

  const summary = useMemo(() => {
    const list = projects ?? [];
    const totalBudget = list.reduce((s, p) => s + (p.budget || 0), 0);
    const completed = list.filter((p) => /completed/i.test(p.status)).length;
    const ongoing = list.filter((p) => /on-?going/i.test(p.status)).length;
    return { total: list.length, totalBudget, completed, ongoing };
  }, [projects]);

  return (
    <div className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <Link to="/transparency" className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden />{t("transparency")}
        </Link>

        <header className="mt-8 max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">Mga Pambansang Proyekto · Transparency</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">National Projects</h1>
          <p className="mt-4 text-muted">
            National government infrastructure projects in Lucena City. Data is sourced from the DPWH Infrastructure Transparency Portal.
          </p>
        </header>

        <div className="mt-8 grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-border bg-surface p-5">
            <p className="text-xs uppercase tracking-wider text-muted">Total</p>
            <p className="mt-1 text-2xl font-semibold text-foreground">{projects ? summary.total : "—"}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-5">
            <p className="text-xs uppercase tracking-wider text-muted">Completed</p>
            <p className="mt-1 text-2xl font-semibold text-foreground">{projects ? summary.completed : "—"}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-5">
            <p className="text-xs uppercase tracking-wider text-muted">On-going</p>
            <p className="mt-1 text-2xl font-semibold text-foreground">{projects ? summary.ongoing : "—"}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-5">
            <p className="text-xs uppercase tracking-wider text-muted">Total budget</p>
            <p className="mt-1 text-2xl font-semibold text-foreground">{projects ? peso(summary.totalBudget) : "—"}</p>
          </div>
        </div>

        {projects === null && (
          <div className="mt-8 space-y-4">
            <Shimmer className="h-10 w-64" />
            {Array.from({ length: 5 }).map((_, i) => <ShimmerCard key={i} lines={2} />)}
          </div>
        )}

        {projects !== null && (
          <>
            <div className="mt-8 flex flex-wrap gap-2">
              {statuses.map((s) => (
                <button key={s} type="button" onClick={() => setFilter(s)}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition ${filter === s ? "border-primary bg-primary text-white" : "border-border bg-surface text-muted hover:border-primary/40 hover:text-foreground"}`}>
                  {s === "all" ? t("all") : s}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <div className="mt-6 rounded-xl border border-border bg-surface p-6 text-sm text-muted">
                {t("live_unavailable")} (No project data could be loaded from the DPWH source.)
              </div>
            ) : (
              <ul className="mt-6 space-y-3">
                {filtered.slice(0, 60).map((p) => (
                  <li key={p.id} className="rounded-xl border border-border bg-surface p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <p className="text-sm font-medium text-foreground">{p.description}</p>
                      <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">{p.status}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                      <span>Budget: <span className="font-medium text-foreground/80">{peso(p.budget)}</span></span>
                      <span>Year: <span className="font-medium text-foreground/80">{p.year}</span></span>
                      <span className="truncate">Location: {p.location}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <p className="mt-6 text-xs text-muted">
              Source: DPWH Infrastructure Transparency Portal. Data may be cached/delayed and is not an official government channel.{" "}
              <a href="https://transparency.dpwh.gov.ph/" target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-primary hover:underline">
                DPWH Portal <ExternalLink className="h-3 w-3" aria-hidden />
              </a>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
