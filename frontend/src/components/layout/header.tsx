import { useState } from "react";
import { Link, NavLink } from "react-router";
import { Menu, X } from "lucide-react";
import BetterLC from "@/assets/better-lucena-city.svg";
import ThemeToggle from "@/components/theme/theme-toggle";
import LocaleToggle from "@/components/theme/locale-toggle";
import { useLocale } from "@/components/theme/locale-provider";
import { isLoggedIn } from "@/lib/api";

const navItems = [
  { key: "home", to: "/" },
  { key: "about", to: "/about" },
  { key: "latest_news", to: "/announcements" },
  { key: "fair_rates", to: "/fares" },
  { key: "services", to: "/services" },
  { key: "transparency", to: "/transparency" },
  { key: "report", to: "/report" },
] as const;

export default function Header() {
  const [open, setOpen] = useState(false);
  const { t } = useLocale();
  const loggedIn = isLoggedIn();
  const joinLink = loggedIn ? "/contribute" : "/contributors";

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/80">
      <div className="border-b border-border bg-primary px-4 py-1.5 text-xs text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <span className="truncate">
            {t("emergency")}:{" "}
            <span className="font-medium">
              {t("hotline_command_center")} {t("hotline_command_center_number")}
            </span>
          </span>
          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            <Link
              to={joinLink}
              className="hidden font-medium underline-offset-2 hover:underline sm:inline"
            >
              {loggedIn ? "Contribute" : "Join Us"}
            </Link>
            <Link
              to="/report"
              className="hidden font-medium underline-offset-2 hover:underline sm:inline"
            >
              {t("report")}
            </Link>
            <a
              href="https://bettergov.ph"
              target="_blank"
              rel="noreferrer"
              className="hidden font-medium underline-offset-2 hover:underline sm:inline"
            >
              {t("bettergov")}
            </a>
            <LocaleToggle variant="top" />
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-3">
          <img
            src={BetterLC}
            alt={t("brand_logo_alt")}
            className="h-10 w-10"
            width={40}
            height={40}
          />
          <div className="leading-tight">
            <span className="block text-base font-semibold text-foreground">
              {t("brand")}
            </span>
            <span className="block text-xs text-muted">
              {t("locality")}, {t("province")}
            </span>
          </div>
        </Link>

        <nav
          className="hidden items-center gap-5 md:flex"
          aria-label={t("primary_nav")}
        >
          {navItems.map((item) => (
            <NavLink
              key={item.key}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-medium transition hover:text-primary ${isActive ? "text-primary" : "text-muted"
                }`
              }
            >
              {t(item.key)}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border text-foreground md:hidden"
          aria-label={open ? t("close") : t("open_menu")}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div
          id="mobile-nav"
          className="border-t border-border bg-surface px-4 py-4 md:hidden"
        >
          <nav className="flex flex-col gap-3" aria-label={t("primary_nav")}>
            {navItems.map((item) => (
              <NavLink
                key={item.key}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `text-sm font-medium hover:text-primary ${isActive ? "text-primary" : "text-foreground"}`
                }
              >
                {t(item.key)}
              </NavLink>
            ))}
            <a
              href="https://bettergov.ph"
              target="_blank"
              rel="noreferrer"
              className="text-sm font-medium text-foreground hover:text-primary"
            >
              {t("bettergov")}
            </a>
          </nav>
          <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">
            <ThemeToggle />
          </div>
        </div>
      )}
    </header>
  );
}
