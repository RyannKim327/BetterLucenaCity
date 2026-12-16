import { useLocale } from "./locale-provider";
import type { Locale } from "@/lib/locale";

const options: { value: Locale; label: string }[] = [
  { value: "en", label: "ENG" },
  { value: "tl", label: "TAG" },
];

type Props = {
  variant?: "default" | "top";
};

export default function LocaleToggle({ variant = "default" }: Props) {
  const { locale, setLocale, t } = useLocale();

  if (variant === "top") {
    return (
      <div
        role="group"
        aria-label={t("language")}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-white"
      >
        {options.map((opt, i) => {
          const active = locale === opt.value;
          return (
            <span key={opt.value} className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setLocale(opt.value)}
                aria-pressed={active}
                aria-current={active ? "true" : undefined}
                className={`transition hover:opacity-100 ${
                  active
                    ? "underline underline-offset-4 decoration-white/90"
                    : "opacity-80 hover:underline hover:underline-offset-4"
                }`}
              >
                {opt.label}
              </button>
              {i < options.length - 1 ? (
                <span aria-hidden className="opacity-60">
                  |
                </span>
              ) : null}
            </span>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label={t("language")}
      className="inline-flex items-center gap-1.5 text-sm font-medium"
    >
      {options.map((opt, i) => {
        const active = locale === opt.value;
        return (
          <span key={opt.value} className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLocale(opt.value)}
              aria-pressed={active}
              className={`transition ${
                active
                  ? "text-primary underline underline-offset-4"
                  : "text-muted hover:text-foreground hover:underline hover:underline-offset-4"
              }`}
            >
              {opt.label}
            </button>
            {i < options.length - 1 ? (
              <span aria-hidden className="text-muted/60">
                |
              </span>
            ) : null}
          </span>
        );
      })}
    </div>
  );
}
