import { useEffect, useState } from "react";
import { Activity, CloudSun, Hammer, type LucideIcon } from "lucide-react";
import { useLocale } from "@/components/theme/locale-provider";
import { Shimmer } from "@/components/ui/shimmer";

type WeatherData = {
  current: {
    temperatureC: number;
    label: string;
    icon: string;
    humidityPct: number;
    windSpeedKph: number;
  };
  daily: {
    date: string;
    minTempC: number;
    maxTempC: number;
    rainProbabilityPct: number;
    icon: string;
  }[];
};

type Earthquake = {
  magnitude?: number;
  location?: string;
  date_time?: string;
  depth_km?: number;
  details_link?: string;
};

type DpwhProject = {
  contractId?: string;
  description?: string;
  budget?: number;
  status?: string;
  infraYear?: string | number;
};

type DpwhData = {
  scope?: string;
  summary: {
    totalProjects: number;
    completed: number;
    ongoing: number;
    totalBudget: number;
  };
  projects: DpwhProject[];
};

type PanelState<T> =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; data: T };

function Panel({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-background p-5">
      <div className="flex items-center gap-2">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-4 w-4" aria-hidden />
        </span>
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      </div>
      <div className="mt-4 text-sm">{children}</div>
    </div>
  );
}

function formatPeso(amount: number): string {
  if (amount >= 1_000_000_000) return `₱${(amount / 1_000_000_000).toFixed(1)}B`;
  if (amount >= 1_000_000) return `₱${(amount / 1_000_000).toFixed(1)}M`;
  return `₱${amount.toLocaleString("en-PH")}`;
}

function weatherCodeToLabel(code: number): { label: string; icon: string } {
  if (code === 0) return { label: "Clear sky", icon: "☀️" };
  if (code <= 2) return { label: "Partly cloudy", icon: "⛅" };
  if (code === 3) return { label: "Overcast", icon: "☁️" };
  if (code <= 48) return { label: "Foggy", icon: "🌫️" };
  if (code <= 57) return { label: "Drizzle", icon: "🌦️" };
  if (code <= 67) return { label: "Rain", icon: "🌧️" };
  if (code <= 77) return { label: "Snow", icon: "🌨️" };
  if (code <= 82) return { label: "Rain showers", icon: "🌧️" };
  if (code <= 86) return { label: "Snow showers", icon: "🌨️" };
  if (code >= 95) return { label: "Thunderstorm", icon: "⛈️" };
  return { label: "Cloudy", icon: "☁️" };
}

async function fetchWeather(): Promise<WeatherData> {
  // Lucena City coords
  const lat = 13.9417;
  const lon = 121.6233;
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FManila&forecast_days=4`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("weather");
  const json = await res.json();
  const c = json.current;
  const curMeta = weatherCodeToLabel(Number(c.weather_code ?? 0));
  const daily = (json.daily?.time ?? []).map((date: string, i: number) => {
    const meta = weatherCodeToLabel(Number(json.daily.weather_code?.[i] ?? 0));
    return {
      date,
      minTempC: Number(json.daily.temperature_2m_min?.[i] ?? 0),
      maxTempC: Number(json.daily.temperature_2m_max?.[i] ?? 0),
      rainProbabilityPct: Number(json.daily.precipitation_probability_max?.[i] ?? 0),
      icon: meta.icon,
    };
  });
  return {
    current: {
      temperatureC: Number(c.temperature_2m ?? 0),
      label: curMeta.label,
      icon: curMeta.icon,
      humidityPct: Number(c.relative_humidity_2m ?? 0),
      windSpeedKph: Number(c.wind_speed_10m ?? 0),
    },
    daily,
  };
}

async function fetchEarthquakes(): Promise<{ earthquakes: Earthquake[] }> {
  // PHIVOLCS public endpoint (may be CORS-restricted; fail gracefully)
  const res = await fetch("https://earthquake.phivolcs.dost.gov.ph/");
  if (!res.ok) throw new Error("quakes");
  const html = await res.text();
  // Parse the monthly earthquake table rows (basic scrape)
  const rows: Earthquake[] = [];
  const rowRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  const cellRegex = /<td[^>]*>([\s\S]*?)<\/td>/gi;
  let m: RegExpExecArray | null;
  while ((m = rowRegex.exec(html)) !== null) {
    const cells: string[] = [];
    let c: RegExpExecArray | null;
    while ((c = cellRegex.exec(m[1])) !== null) {
      cells.push(c[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
    }
    // PHIVOLCS table: DateTime, Lat, Lon, Depth, Mag, Location, [link]
    if (cells.length >= 6 && /\d{4}-\d{2}-\d{2}/.test(cells[0])) {
      const mag = parseFloat(cells[4]);
      const linkMatch = m[1].match(/href="([^"]+)"/i);
      const href = linkMatch ? linkMatch[1] : undefined;
      const details_link = href
        ? href.startsWith("http")
          ? href
          : `https://earthquake.phivolcs.dost.gov.ph/${href.replace(/^\//, "")}`
        : undefined;
      rows.push({
        date_time: cells[0],
        depth_km: parseFloat(cells[3]),
        magnitude: Number.isFinite(mag) ? mag : undefined,
        location: cells[5],
        details_link,
      });
    }
    if (rows.length >= 10) break;
  }
  // Filter to nearby-ish (rough: mentions Quezon/Lucena or just show recent few)
  const nearby = rows.filter((r) =>
    /quezon|lucena|tayabas|pagbilao|sariaya|candelaria|batangas|laguna|marinduque|camarines|bondoc/i.test(
      r.location || "",
    ),
  );
  return { earthquakes: (nearby.length > 0 ? nearby : rows).slice(0, 5) };
}

async function fetchDpwh(): Promise<DpwhData> {
  // Try the Next-style API if proxied, otherwise fall back to DPWH public endpoint
  const tryUrls = [
    "/api/dpwh/projects?search=Lucena",
    "https://api.dpwh.gov.ph/api/v1/projects?search=Lucena&per_page=50",
  ];
  let lastErr: unknown = null;
  for (const url of tryUrls) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      // normalize possible shapes
      if (data && data.summary) return data as DpwhData;
      if (Array.isArray(data?.data) || Array.isArray(data?.projects)) {
        const projects: DpwhProject[] = (data.data ?? data.projects ?? []).map((p: any) => ({
          contractId: p.contractId ?? p.contract_id ?? p.id,
          description: p.description ?? p.project_description ?? p.name,
          budget: Number(p.budget ?? p.contract_cost ?? p.amount ?? 0),
          status: p.status ?? p.project_status,
          infraYear: p.infraYear ?? p.infra_year ?? p.year,
        }));
        const totalBudget = projects.reduce((s, p) => s + (p.budget || 0), 0);
        const completed = projects.filter((p) => /completed/i.test(p.status || "")).length;
        const ongoing = projects.filter((p) => /on-?going/i.test(p.status || "")).length;
        return {
          scope: "Lucena",
          summary: { totalProjects: projects.length, completed, ongoing, totalBudget },
          projects,
        };
      }
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr ?? new Error("dpwh");
}

export default function LiveDataSection() {
  const { t } = useLocale();
  const [weather, setWeather] = useState<PanelState<WeatherData>>({ status: "loading" });
  const [quakes, setQuakes] = useState<PanelState<{ earthquakes: Earthquake[] }>>({
    status: "loading",
  });
  const [dpwh, setDpwh] = useState<PanelState<DpwhData>>({ status: "loading" });

  useEffect(() => {
    let mounted = true;

    fetchWeather()
      .then((data) => mounted && setWeather({ status: "ready", data }))
      .catch(() => mounted && setWeather({ status: "error" }));

    fetchEarthquakes()
      .then((data) => mounted && setQuakes({ status: "ready", data }))
      .catch(() => mounted && setQuakes({ status: "error" }));

    fetchDpwh()
      .then((data) => mounted && setDpwh({ status: "ready", data }))
      .catch(() => mounted && setDpwh({ status: "error" }));

    return () => {
      mounted = false;
    };
  }, []);

  const loadingAny =
    weather.status === "loading" ||
    quakes.status === "loading" ||
    dpwh.status === "loading";

  const ongoingProjects =
    dpwh.status === "ready"
      ? dpwh.data.projects.filter((p) => /on-?going/i.test(p.status || "")).slice(0, 3)
      : [];

  return (
    <section id="live-data" className="scroll-mt-20 border-b border-border bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">
            {t("live_data")}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t("live_data_intro")}
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            {t("source")}: Open-Meteo · Phivolcs · DPWH. {t("disclaimer")}
          </p>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          <Panel title="Weather · Lucena City" icon={CloudSun}>
            {weather.status === "loading" && (
              <div className="space-y-3">
                <Shimmer className="h-8 w-28" />
                <Shimmer className="h-4 w-40" />
                <Shimmer className="h-4 w-full" />
                <Shimmer className="h-4 w-5/6" />
              </div>
            )}
            {weather.status === "error" && (
              <p className="text-muted">{t("live_unavailable")}</p>
            )}
            {weather.status === "ready" && (
              <div>
                <p className="flex items-baseline gap-2">
                  <span className="text-3xl" aria-hidden>
                    {weather.data.current.icon}
                  </span>
                  <span className="text-3xl font-bold text-foreground">
                    {Math.round(weather.data.current.temperatureC)}°C
                  </span>
                </p>
                <p className="mt-1 text-muted">{weather.data.current.label}</p>
                <p className="mt-1 text-xs text-muted">
                  Humidity {weather.data.current.humidityPct}% · Wind{" "}
                  {weather.data.current.windSpeedKph} km/h
                </p>
                <ul className="mt-4 space-y-2 border-t border-border pt-3">
                  {weather.data.daily.slice(0, 4).map((d) => (
                    <li
                      key={d.date}
                      className="flex items-center justify-between gap-3 text-xs text-muted"
                    >
                      <span>
                        <span aria-hidden>{d.icon} </span>
                        {new Date(d.date).toLocaleDateString("en-PH", {
                          weekday: "short",
                        })}
                      </span>
                      <span>
                        {Math.round(d.minTempC)}°–{Math.round(d.maxTempC)}°C ·{" "}
                        {d.rainProbabilityPct}% rain
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Panel>

          <Panel title="Recent earthquakes" icon={Activity}>
            {quakes.status === "loading" && (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="space-y-1.5">
                    <Shimmer className="h-4 w-full" />
                    <Shimmer className="h-3 w-2/3" />
                  </div>
                ))}
              </div>
            )}
            {quakes.status === "error" && (
              <p className="text-muted">{t("live_unavailable")}</p>
            )}
            {quakes.status === "ready" && quakes.data.earthquakes.length === 0 && (
              <p className="text-muted">{t("no_earthquakes")}</p>
            )}
            {quakes.status === "ready" && quakes.data.earthquakes.length > 0 && (
              <ul className="space-y-3">
                {quakes.data.earthquakes.slice(0, 5).map((q, i) => (
                  <li key={q.details_link ?? i} className="text-sm">
                    {q.details_link ? (
                      <a
                        href={q.details_link}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="font-medium text-foreground hover:text-primary hover:underline"
                      >
                        M{q.magnitude?.toFixed(1)} · {q.location}
                      </a>
                    ) : (
                      <p className="font-medium text-foreground">
                        M{q.magnitude?.toFixed(1)} · {q.location}
                      </p>
                    )}
                    <p className="mt-0.5 text-xs text-muted">
                      {q.date_time} · {q.depth_km} km deep
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel
            title={`DPWH Projects · ${dpwh.status === "ready" ? dpwh.data.scope ?? "Lucena" : "Lucena"}`}
            icon={Hammer}
          >
            {dpwh.status === "loading" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Shimmer key={i} className="h-4 w-full" />
                  ))}
                </div>
                <Shimmer className="h-16 w-full" />
              </div>
            )}
            {dpwh.status === "error" && (
              <p className="text-muted">{t("live_unavailable")}</p>
            )}
            {dpwh.status === "ready" && (
              <>
                <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-muted">
                  <li>
                    <span className="font-semibold text-foreground">
                      {dpwh.data.summary.totalProjects.toLocaleString()}
                    </span>{" "}
                    total
                  </li>
                  <li>
                    <span className="font-semibold text-foreground">
                      {dpwh.data.summary.completed.toLocaleString()}
                    </span>{" "}
                    completed
                  </li>
                  <li>
                    <span className="font-semibold text-foreground">
                      {dpwh.data.summary.ongoing.toLocaleString()}
                    </span>{" "}
                    ongoing
                  </li>
                  <li>
                    <span className="font-semibold text-foreground">
                      {formatPeso(dpwh.data.summary.totalBudget)}
                    </span>{" "}
                    budget
                  </li>
                </ul>
                {ongoingProjects.length > 0 && (
                  <ul className="mt-4 space-y-3 border-t border-border pt-3">
                    {ongoingProjects.map((p, i) => (
                      <li key={p.contractId ?? i} className="text-xs leading-5 text-muted">
                        <p className="line-clamp-2 text-foreground/90">{p.description}</p>
                        <p className="mt-0.5">
                          {p.budget ? formatPeso(p.budget) : "—"} · {p.status} · {p.infraYear}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </Panel>
        </div>

        {loadingAny && (
          <p className="mt-4 text-xs text-muted" role="status">
            {t("loading")}
          </p>
        )}
      </div>
    </section>
  );
}
