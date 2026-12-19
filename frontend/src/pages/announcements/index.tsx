import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, CalendarDays, ExternalLink } from "lucide-react";
import { api } from "@/lib/api";
import { useLocale } from "@/components/theme/locale-provider";
import { ShimmerCard } from "@/components/ui/shimmer";

type Announcement = {
  id?: number | string;
  title?: string | null;
  content?: string | null;
  date_added?: string | null;
  data_source?: string[] | string | null;
};

function formatDate(value: string | null | undefined): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" });
}

function normalizeSources(a: Announcement): string[] {
  const raw = a.data_source;
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter((s) => typeof s === "string" && s.trim());
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
      try {
        const p = JSON.parse(trimmed);
        if (Array.isArray(p)) return p.filter((s) => typeof s === "string");
      } catch { /* ignore */ }
    }
    return trimmed.split(",").map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

function excerpt(text: string | null | undefined, max = 220): string {
  if (!text) return "";
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length <= max ? clean : clean.slice(0, max).trimEnd() + "…";
}

export default function AnnouncementsPage() {
  const { t } = useLocale();
  const [items, setItems] = useState<Announcement[] | null>(null);

  useEffect(() => {
    let mounted = true;
    api.get("/api/news").then((res) => {
      if (!mounted) return;
      setItems(Array.isArray(res.data) ? res.data : []);
    }).catch(() => mounted && setItems([]));
    return () => { mounted = false; };
  }, []);

  return (
    <div className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("home")}
        </Link>

        <header className="mt-8 max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">Mga Abiso at Balita</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">News & Announcements</h1>
          <p className="mt-4 text-muted">{t("news_intro")}</p>
        </header>

        {items === null && (
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => <ShimmerCard key={i} lines={4} />)}
          </div>
        )}

        {items !== null && items.length === 0 && (
          <div className="mt-10 rounded-xl border border-border bg-surface p-6 text-sm text-muted">{t("news_empty")}</div>
        )}

        {items !== null && items.length > 0 && (
          <ul className="mt-10 grid gap-4 md:grid-cols-2">
            {items.map((a, idx) => {
              const sources = normalizeSources(a);
              return (
                <li key={a.id ?? idx}>
                  <article className="flex h-full flex-col rounded-xl border border-border bg-surface p-5 transition hover:border-primary/40 hover:shadow-sm">
                    <div className="flex items-center gap-2 text-xs text-muted">
                      <CalendarDays className="h-3.5 w-3.5 text-primary" aria-hidden />
                      <span>{formatDate(a.date_added) || "—"}</span>
                    </div>
                    <h2 className="mt-3 text-lg font-semibold leading-snug text-foreground">{a.title || "Untitled announcement"}</h2>
                    <p className="mt-3 text-sm leading-6 text-muted">{excerpt(a.content)}</p>
                    {sources.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {sources.slice(0, 1).map((s) => (
                          <a key={s} href={s} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                            <ExternalLink className="h-3 w-3" aria-hidden />{t("source")}
                          </a>
                        ))}
                      </div>
                    )}
                    <div className="mt-auto pt-5">
                      {a.id != null ? (
                        <Link to={`/announcements/${a.id}`} className="inline-flex items-center rounded-lg border border-border px-4 py-2 text-sm font-medium text-primary transition hover:border-primary/40 hover:bg-primary/5">
                          {t("news_read_more")} →
                        </Link>
                      ) : (
                        <span className="text-xs text-muted">{t("news_read_more")}</span>
                      )}
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
