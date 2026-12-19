import { Moon, Sun, Monitor } from "lucide-react";
import { useLocale } from "./locale-provider";
import { useTheme, type ThemeMode } from "./theme-provider";

const options: { mode: ThemeMode; labelKey: string; Icon: typeof Sun }[] = [
  { mode: "light", labelKey: "light", Icon: Sun },
  { mode: "dark", labelKey: "dark", Icon: Moon },
  { mode: "system", labelKey: "system", Icon: Monitor },
];

export default function ThemeToggle() {
  const { mode, setMode } = useTheme();
  const { t } = useLocale();

  return (
    <div
      role="group"
      aria-label={t("color_theme")}
      className="inline-flex items-center rounded-full border border-border bg-surface p-0.5"
    >
      {options.map(({ mode: value, labelKey, Icon }) => {
        const active = mode === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => setMode(value)}
            aria-pressed={active}
            aria-label={t(labelKey)}
            title={t(labelKey)}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-200 delay-75 ${
              active
                ? "bg-primary text-white"
                : "text-muted hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
