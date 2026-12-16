import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, CalendarDays, ExternalLink, Newspaper } from "lucide-react";
import { api } from "@/lib/api";
import { useLocale } from "@/components/theme/locale-provider";
import { ShimmerCard } from "@/components/ui/shimmer";

type Announcement = {
  id?: number | string;
  title?: string | null;
  content?: string | null;
  date_added?: string | null;
  data_source?: string[] | string | null;
  source?: string | null;
};

function formatDate(value: string | null | undefined): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-PH", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function normalizeSources(a: Announcement): string[] {
  const raw = a.data_source ?? a.source;
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter((s) => typeof s === "string" && s.trim());
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    // try JSON array
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parsed.filter((s) => typeof s === "string");
      } catch {
        /* fall through */
      }
    }
    return trimmed.split(",").map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

function excerpt(text: string | null | undefined, max = 160): string {
  if (!text) return "";
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max).trimEnd() + "…";
}

export default function AnnouncementsSection() {
  const { t } = useLocale();
  const [items, setItems] = useState<Announcement[] | null>(null);

  useEffect(() => {
    let mounted = true;
    api
      .get("/api/news")
      .then((res) => {
        if (!mounted) return;
        const data = Array.isArray(res.data) ? res.data : [];
        setItems(data);
      })
      .catch(() => {
        if (!mounted) return;
        setItems([]);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const visible = (items ?? []).slice(0, 3);

  return (
    <section id="announcements" className="scroll-mt-20 border-b border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">
            {t("latest_news")}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t("news_intro")}
          </h2>
        </div>

        {items === null && (
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <ShimmerCard key={i} lines={4} />
            ))}
          </div>
        )}

        {items !== null && visible.length === 0 && (
          <div className="mt-10 rounded-xl border border-border bg-background p-6 text-sm text-muted">
            {t("news_empty")}
          </div>
        )}

        {items !== null && visible.length > 0 && (
          <div>
            <div className="mt-6">
              <Link
                to="/announcements"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                {t("view_all")}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {visible.map((a, idx) => {
              const sources = normalizeSources(a);
              return (
                <article
                  key={a.id ?? idx}
                  className="flex h-full flex-col rounded-xl border border-border bg-background p-5 transition hover:border-primary/40 hover:shadow-sm"
                >
                  <div className="flex items-center gap-2 text-xs text-muted">
                    <CalendarDays className="h-3.5 w-3.5 text-primary" aria-hidden />
                    <span>{formatDate(a.date_added) || "—"}</span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold leading-snug text-foreground">
                    {a.title || "Untitled announcement"}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-muted">
                    {excerpt(a.content, 170) || "—"}
                  </p>

                  {sources.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {sources.slice(0, 2).map((s) => (
                        <a
                          key={s}
                          href={s}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" aria-hidden />
                          {t("source")}
                        </a>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto pt-5">
                    {a.id !== undefined && a.id !== null ? (
                      <Link
                        to={`/announcements/${a.id}`}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                      >
                        {t("news_read_more")}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                      </Link>
                    ) : (
                      <div className="inline-flex items-center gap-2 text-xs text-muted">
                        <Newspaper className="h-3.5 w-3.5" aria-hidden />
                        <span>{t("latest_news")}</span>
                      </div>
                    )}
                  </div>
                </article>
              );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
