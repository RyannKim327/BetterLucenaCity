import { Link } from "react-router";
import { ArrowLeft, ExternalLink } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import Card from "@/components/ui/card";
import { useLocale } from "@/components/theme/locale-provider";
import { LucenaHistory } from "@/lib/data/history";

export default function HistoryPage() {
  const { t } = useLocale();
  return (
    <div className="bg-background">
      <PageHeader
        eyebrow={t("history")}
        title={t("history")}
        description={t("history_intro")}
      />
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Link
          to="/about"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("about")}
        </Link>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {LucenaHistory.timeline.map((item, i) => (
            <Card key={`${i}-${item.date}`}>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                {item.date}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.content}</p>
            </Card>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-4">
          {LucenaHistory.sources.map((source) => (
            <a
              key={source.url}
              href={source.url}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              {source.title}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
