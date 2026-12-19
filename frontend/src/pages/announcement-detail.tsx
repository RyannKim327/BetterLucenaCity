import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, CalendarDays, ExternalLink } from "lucide-react";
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
  approved_by?: string | null;
};

function sourcesOf(a: Announcement | undefined): string[] {
  const raw = a?.data_source ?? a?.source;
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

export default function AnnouncementDetailPage() {
  const { id } = useParams();
  const { t } = useLocale();
  const [item, setItem] = useState<Announcement | null | undefined>(undefined);

  useEffect(() => {
    let mounted = true;
    api
      .get("/api/news")
      .then((res) => {
        if (!mounted) return;
        const list: Announcement[] = Array.isArray(res.data) ? res.data : [];
        setItem(list.find((a) => String(a.id) === String(id)) ?? null);
      })
      .catch(() => {
        if (mounted) setItem(null);
      });
    return () => {
      mounted = false;
    };
  }, [id]);

  if (item === undefined) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-sm text-muted">
        {t("loading")}
      </div>
    );
  }

  if (item === null) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-2xl font-bold text-foreground">{t("not_found")}</h1>
        <p className="mt-2 text-sm text-muted">{t("not_found_text")}</p>
        <Link
          to="/announcements"
          className="mt-6 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white"
        >
          {t("back_to_announcements")}
        </Link>
      </div>
    );
  }

  const sources = sourcesOf(item);

  return (
    <div className="bg-background">
      <div className="border-b border-border bg-surface">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
          <Link
            to="/announcements"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            {t("back_to_announcements")}
          </Link>
          <p className="mt-6 text-xs font-medium uppercase tracking-widest text-primary">
            {t("announcements")}
          </p>
          <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight text-foreground">
            {item.title || "Untitled announcement"}
          </h1>
          <div className="mt-3 flex items-center gap-2 text-sm text-muted">
            <CalendarDays className="h-4 w-4 text-primary" aria-hidden />
            <time dateTime={item.date_added ?? undefined}>
              {formatDate(item.date_added)}
            </time>
          </div>
        </div>
      </div>

      <section className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <Card>
          <Markdown content={item.content} />
          {sources.length > 0 && (
            <div className="mt-8 rounded-xl border border-border px-4 py-3">
              <p className="text-xs font-medium uppercase tracking-widest text-muted">
                {t("references")}
              </p>
              <ul className="mt-2 space-y-1">
                {sources.map((url, i) => (
                  <li key={`${url}-${i}`} className="flex items-start gap-2 truncate text-sm">
                    <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="font-medium text-primary hover:underline"
                    >
                      {url}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>

        <div className="mt-6">
          <Link
            to="/announcements"
            className="inline-flex rounded-lg border border-border px-5 py-2 text-sm font-medium text-primary transition hover:bg-surface"
          >
            {t("view_all_announcements")}
          </Link>
        </div>
      </section>
    </div>
  );
}
