import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, CalendarDays, ExternalLink } from "lucide-react";
import { api } from "@/lib/api";
import { useLocale } from "@/components/theme/locale-provider";
import { Shimmer, ShimmerCard } from "@/components/ui/shimmer";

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
      try { const p = JSON.parse(trimmed); if (Array.isArray(p)) return p.filter((s) => typeof s === "string"); } catch { /* ignore */ }
    }
    return trimmed.split(",").map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

export default function AnnouncementDetailPage() {
  const { id } = useParams();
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

  const item = useMemo(() => {
    if (!items || id == null) return null;
    return items.find((a) => String(a.id) === String(id)) ?? null;
  }, [items, id]);

  const notFound = items !== null && !item;

  return (
    <div className="bg-background">
      <div className="mx-auto max-w-3xl px-4 py-16">
        <Link to="/announcements" className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("latest_news")}
        </Link>

        {items === null && (
          <div className="mt-8 space-y-4">
            <Shimmer className="h-4 w-32" />
            <Shimmer className="h-10 w-3/4" />
            <Shimmer className="h-4 w-40" />
            <div className="mt-6"><ShimmerCard lines={6} /></div>
          </div>
        )}

        {notFound && (
          <div className="mt-10 rounded-xl border border-border bg-surface p-8">
            <h1 className="text-2xl font-bold text-foreground">Announcement not found</h1>
            <p className="mt-2 text-muted">The announcement you're looking for may have been removed or is unavailable.</p>
            <Link to="/announcements" className="mt-4 inline-flex text-sm font-medium text-primary hover:underline">Back to announcements</Link>
          </div>
        )}

        {item && (
          <article className="mt-8">
            <p className="text-sm font-medium uppercase tracking-wide text-primary">News & Announcement</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{item.title || "Untitled announcement"}</h1>
            <div className="mt-3 flex items-center gap-2 text-sm text-muted">
              <CalendarDays className="h-4 w-4 text-primary" aria-hidden />
              <span>{formatDate(item.date_added) || "—"}</span>
            </div>

            <div className="mt-8 rounded-xl border border-border bg-surface p-6 sm:p-8">
              <div className="whitespace-pre-wrap text-sm leading-7 text-foreground/90 sm:text-base">
                {item.content || "—"}
              </div>

              {normalizeSources(item).length > 0 && (
                <div className="mt-8 border-t border-border pt-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">References</p>
                  <ul className="mt-3 space-y-2">
                    {normalizeSources(item).map((u, i) => (
                      <li key={`${u}-${i}`} className="truncate">
                        <a href={u} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
                          <span className="truncate">{u}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="mt-6">
              <Link to="/announcements" className="inline-flex items-center rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:border-primary/40 hover:text-primary">
                View all announcements
              </Link>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
