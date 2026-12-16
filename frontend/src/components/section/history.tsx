import { CalendarClock } from "lucide-react";
import { useLocale } from "@/components/theme/locale-provider";

type TimelineItem = {
  date: string;
  content: string;
};

const timeline: TimelineItem[] = [
  {
    date: "1571-1572",
    content:
      "Captain Juan de Salcedo explored the area that would become Lucena as part of the Spanish exploration of the region.",
  },
  {
    date: "1580",
    content:
      "Franciscan missionaries established the town of Tayabas; the area that would become Lucena remained part of it.",
  },
  {
    date: "November 3, 1879",
    content:
      "The community was officially named Lucena, associated with Father Mariano Granja, a Spanish Franciscan friar from Lucena, Spain.",
  },
  {
    date: "June 1, 1882",
    content:
      "Lucena became an independent town, aided by growing maritime trade through the Cotta port.",
  },
  {
    date: "June 17, 1961",
    content:
      "Lucena officially became a chartered city through Republic Act No. 3271.",
  },
  {
    date: "August 19, 1962",
    content:
      "Lucena's cityhood was formally inaugurated during the 84th birthday anniversary of President Manuel L. Quezon.",
  },
  {
    date: "July 1, 1991",
    content:
      "Lucena was declared a highly urbanized city, strengthening its administrative independence from Quezon Province.",
  },
  {
    date: "Today",
    content:
      "Lucena continues to grow as a major urban, commercial, governmental, educational, and transportation center in Quezon Province.",
  },
];

export default function HistorySection() {
  const { t } = useLocale();
  const featured = timeline[timeline.length - 1];
  const rest = timeline.slice(0, -1).slice(-3);

  return (
    <section id="history" className="scroll-mt-20 bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">
            {t("history")}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t("history_intro")}
          </h2>
        </div>

        <div className="mt-10 flex flex-col-reverse md:grid gap-3 md:grid-cols-5">
          <article className="flex flex-col rounded-xl border border-border bg-background p-6 md:col-span-2">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-primary">
              <CalendarClock className="h-4 w-4" aria-hidden />
              <span>{featured.date}</span>
            </div>
            <p className="mt-4 text-base leading-7 text-foreground">
              {featured.content}
            </p>
            <p className="mt-auto pt-6 text-xs text-muted">
              {t("source")}: Kiddle / Philippines Cities / Wisdom Library
            </p>
          </article>

          <div className="grid gap-3 md:col-span-3">
            {rest.map((item) => (
              <article
                key={item.date}
                className="rounded-xl border border-border bg-background px-5 py-4"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
                  <p className="shrink-0 text-xs font-semibold uppercase tracking-wider text-primary sm:w-32">
                    {item.date}
                  </p>
                  <p className="text-sm leading-6 text-muted">{item.content}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
