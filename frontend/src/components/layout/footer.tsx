import { useLocale } from "@/components/theme/locale-provider";

export default function Footer() {
  const { t } = useLocale();

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="text-base font-semibold text-foreground">{t("brand")}</p>
            <p className="mt-2 text-sm text-muted">{t("tagline")}</p>
            <p className="mt-4 text-sm text-muted">{t("footer_note")}</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{t("explore_services")}</p>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>
                <a className="hover:text-primary" href="/services">
                  {t("services")}
                </a>
              </li>
              <li>
                <a className="hover:text-primary" href="/announcements">
                  {t("announcements")}
                </a>
              </li>
              <li>
                <a className="hover:text-primary" href="/fares">
                  {t("fares")}
                </a>
              </li>
              <li>
                <a className="hover:text-primary" href="/emergency/hotlines">
                  {t("emergency_hotlines")}
                </a>
              </li>
              <li>
                <a className="hover:text-primary" href="/report">
                  {t("report")}
                </a>
              </li>
              <li>
                <a className="hover:text-primary" href="/sitemap">
                  {t("sitemap")}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{t("transparency")}</p>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>
                <a className="hover:text-primary" href="/transparency">
                  {t("transparency")}
                </a>
              </li>
              <li>
                <a className="hover:text-primary" href="/legal">
                  {t("legal")}
                </a>
              </li>
              <li>
                <a className="hover:text-primary" href="/barangays">
                  {t("barangays")}
                </a>
              </li>
              <li>
                <a className="hover:text-primary" href="/history">
                  {t("history")}
                </a>
              </li>
              <li>
                <a className="hover:text-primary" href="/privacy">
                  {t("privacy")}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{t("contact")}</p>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>
                {t("hotline_command_center")}:{" "}
                {t("hotline_command_center_number")}
              </li>
              <li>
                {t("hotline_fire_station")}:{" "}
                {t("hotline_fire_station_number")}
              </li>
              <li>
                <a
                  className="hover:text-primary"
                  href="https://bettergov.ph"
                  target="_blank"
                  rel="noreferrer"
                >
                  {t("bettergov")}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-border pt-6 text-xs text-muted">
          <p>{t("disclaimer")}</p>
          <p className="mt-2">
            © {new Date().getFullYear()} {t("brand")}. {t("footer_copyright")}
          </p>
        </div>
      </div>
    </footer>
  );
}
