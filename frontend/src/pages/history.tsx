import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import { useLocale } from "@/components/theme/locale-provider";

const timeline = [
  { date: "1571–1572", content: "Captain Juan de Salcedo explored the area that would become Lucena as part of the Spanish exploration of the region." },
  { date: "1580", content: "Franciscan missionaries established the town of Tayabas; the area that would become Lucena remained part of it." },
  { date: "1700s", content: "Coastal communities built strong forts, or 'kuta,' to protect themselves from Moro pirate attacks. The area became associated with the name 'Cotta,' from the Tagalog word 'kuta' (fort)." },
  { date: "November 3, 1879", content: "The community was officially named Lucena, associated with Father Mariano Granja, a Spanish Franciscan friar from Lucena, Spain." },
  { date: "June 1, 1882", content: "Lucena became an independent town, aided by growing maritime trade through the Cotta port and the defeat of Moro pirates." },
  { date: "1896", content: "During the Philippine Revolution, local residents participated in the struggle against Spanish rule. José Zaballero led local fighters in Lucena." },
  { date: "1898", content: "After Philippine independence was declared, Don Crisanto Marquez became Lucena's first elected leader during the First Philippine Republic." },
  { date: "1901", content: "The provincial capital of Tayabas was transferred from Tayabas town to Lucena because of Lucena's central location and accessibility." },
  { date: "December 27, 1941", content: "Lucena was occupied by Japanese forces during World War II." },
  { date: "January 25, 1945", content: "Hunters ROTC guerrillas successfully drove Japanese forces out of Lucena." },
  { date: "April 4, 1945", content: "American and Philippine Commonwealth forces arrived, bringing liberation to the province." },
  { date: "June 17, 1961", content: "Lucena officially became a chartered city through Republic Act No. 3271." },
  { date: "August 19, 1962", content: "Lucena's cityhood was formally inaugurated during the 84th birthday anniversary of President Manuel L. Quezon." },
  { date: "July 1, 1991", content: "Lucena was declared a highly urbanized city, strengthening its administrative independence from Quezon Province." },
  { date: "Today", content: "Lucena continues to grow as a major urban, commercial, governmental, educational, and transportation center in Quezon Province." },
];

const sources = [
  { title: "Lucena Facts for Kids - Kiddle", url: "https://kids.kiddle.co/Lucena" },
  { title: "Lucena City History - Philippines Cities", url: "https://philippinescities.com/lucena-city-quezon" },
  { title: "Lucena - Wisdom Library", url: "https://www.wisdomlib.org/cities/lucena-2380" },
];

export default function HistoryPage() {
  const { t } = useLocale();
  return (
    <div className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden />{t("home")}
        </Link>

        <header className="mt-8 max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">Nakaraan at Kasaysayan</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">History</h1>
          <p className="mt-4 text-muted">What Lucena was before it became the highly urbanized city it is today.</p>
        </header>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {timeline.map((item) => (
            <article key={item.date} className="rounded-xl border border-border bg-surface p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">{item.date}</p>
              <p className="mt-2 text-sm leading-6 text-muted">{item.content}</p>
            </article>
          ))}
        </div>

        <div className="mt-10 rounded-xl border border-border bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">{t("source")}</p>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
            {sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noreferrer noopener" className="text-sm font-medium text-primary hover:underline">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
