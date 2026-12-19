import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, MapPin } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import Card from "@/components/ui/card";
import { api } from "@/lib/api";
import { useLocale } from "@/components/theme/locale-provider";
import { disasterTips } from "@/lib/data/emergency";

type Center = {
  id?: string | number;
  name?: string;
  barangay?: string;
  latitude?: number | string | null;
  longitude?: number | string | null;
};

export default function PlanningPage() {
  const { t } = useLocale();
  const [centers, setCenters] = useState<Center[] | null>(null);

  useEffect(() => {
    let mounted = true;
    api
      .get("/api/evacuation")
      .then((res) => {
        if (mounted) setCenters(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        if (mounted) setCenters([]);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="bg-background">
      <PageHeader
        eyebrow={t("emergency")}
        title={t("disaster_preparedness")}
        description="Practical guidance for earthquakes, floods, typhoons, and fire — plus the city's evacuation centers."
      />
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Link
          to="/emergency/hotlines"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("emergency_hotlines")}
        </Link>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {disasterTips.map((tip) => (
            <Card key={tip.id}>
              <h2 className="text-lg font-semibold text-foreground">{tip.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{tip.description}</p>
              <ul className="mt-4 list-disc space-y-1 pl-5 text-sm leading-6 text-muted">
                {tip.tips.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </Card>
          ))}
        </div>

        <h2 className="mt-12 text-xl font-bold tracking-tight text-foreground">
          {t("evacuation_centers")}
        </h2>
        {centers === null && (
          <p className="mt-4 text-sm text-muted">{t("loading")}</p>
        )}
        {centers?.length === 0 && (
          <p className="mt-4 text-sm text-muted">{t("live_unavailable")}</p>
        )}
        {centers && centers.length > 0 && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
            {centers.map((center, i) => (
              <Card key={center.id ?? i}>
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                  <div>
                    <h3 className="font-medium text-foreground">
                      {center.name || "Evacuation center"}
                    </h3>
                    {center.barangay && (
                      <p className="mt-1 text-sm text-muted">Barangay {center.barangay}</p>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
