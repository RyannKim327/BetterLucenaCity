import { useLocale } from "./locale-provider";
import type { Locale } from "@/lib/locale";

const options: { value: Locale; labelKey: string }[] = [
  { value: "en", labelKey: "en_short" },
  { value: "tl", labelKey: "tl_short" },
];

export default function LocaleToggle() {
  const { locale, setLocale, t } = useLocale();

  return (
    <div
      role="group"
      aria-label={t("language")}
      className="inline-flex items-center rounded-full border border-border bg-surface p-0.5 text-sm"
    >
      {options.map((opt) => {
        const active = locale === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => setLocale(opt.value)}
            aria-pressed={active}
            className={`rounded-full px-2.5 py-1 font-medium transition-colors duration-200 delay-75 ${
              active
                ? "bg-primary text-white"
                : "text-muted hover:text-foreground"
            }`}
          >
            {t(opt.labelKey)}
          </button>
        );
      })}
    </div>
  );
}
