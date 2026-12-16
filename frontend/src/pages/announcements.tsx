import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, CalendarDays, ExternalLink } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import Card from "@/components/ui/card";
import Markdown from "@/components/ui/markdown";
import { api } from "@/lib/api";
import { useLocale } from "@/components/theme/locale-provider";

type Announcement = {
  id?: number | string;
  title?: string | null;
  content?: string | null;
  date_added?: string | null;
  data_source?: string[] | string | null;
  source?: string | null;
};

function sourcesOf(a: Announcement): string[] {
  const raw = a.data_source ?? a.source;
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter((s) => typeof s === "string" && s.trim());
  if (typeof raw === "string") {
    const t = raw.trim();
    if (!t) return [];
    if (t.startsWith("[")) {
      try {
        const parsed = JSON.parse(t);
        if (Array.isArray(parsed)) return parsed.filter((s) => typeof s === "string");
      } catch {
        /* fall through */
      }
    }
    return t.split(",").map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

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

export default function AnnouncementsPage() {
  const { t } = useLocale();
  const [items, setItems] = useState<Announcement[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    api
      .get("/api/news")
      .then((res) => {
        if (!mounted) return;
        setItems(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        if (mounted) {
          setFailed(true);
          setItems([]);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="bg-background">
      <PageHeader
        eyebrow={t("latest_news")}
        title={t("announcements")}
        description={t("announcements_intro")}
      />
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("home")}
        </Link>

        {failed && (
          <p className="mt-8 text-sm text-muted">{t("live_unavailable")}</p>
        )}
        {items === null && !failed && (
          <p className="mt-8 text-sm text-muted">{t("loading")}</p>
        )}
        {items !== null && items.length === 0 && !failed && (
          <p className="mt-8 text-sm text-muted">{t("news_empty")}</p>
        )}

        <div className="mt-6 space-y-4">
          {items?.map((a, idx) => {
            const sources = sourcesOf(a);
            return (
              <Card key={a.id ?? idx}>
                <div className="flex items-center gap-2 text-xs text-muted">
                  <CalendarDays className="h-3.5 w-3.5 text-primary" aria-hidden />
                  <time dateTime={a.date_added ?? undefined}>
                    {formatDate(a.date_added) || "—"}
                  </time>
                </div>
                <h2 className="mt-2 text-lg font-semibold leading-snug text-foreground">
                  {a.title || "Untitled announcement"}
                </h2>
                <div className="mt-3 max-h-24 overflow-hidden">
                  <Markdown content={a.content} />
                </div>
                {sources.length > 0 && (
                  <ul className="mt-3 space-y-1">
                    {sources.slice(0, 3).map((url) => (
                      <li key={url} className="truncate">
                        <a
                          href={url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" aria-hidden />
                          {url}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
                {a.id !== undefined && a.id !== null && (
                  <Link
                    to={`/announcements/${a.id}`}
                    className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary/90"
                  >
                    {t("news_read_more")} →
                  </Link>
                )}
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
