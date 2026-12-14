import { Languages } from "lucide-react";
import { useLocale } from "./locale-provider";

export default function LocalePrompt() {
  const { hasChosenLocale, setLocale, t } = useLocale();

  if (hasChosenLocale) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t("choose_language")}
    >
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-xl">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Languages className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              {t("choose_language")}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {t("choose_language_desc")}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setLocale("en")}
            className="group rounded-xl border border-border bg-background px-4 py-4 text-left transition hover:border-primary hover:bg-primary/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="block text-base font-semibold text-foreground">
              {t("english")}
            </span>
            <span className="mt-1 block text-sm text-muted">
              {t("continue_english")}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setLocale("tl")}
            className="group rounded-xl border border-border bg-background px-4 py-4 text-left transition hover:border-primary hover:bg-primary/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="block text-base font-semibold text-foreground">
              {t("tagalog")}
            </span>
            <span className="mt-1 block text-sm text-muted">
              {t("continue_tagalog")}
            </span>
          </button>
        </div>

        <p className="mt-5 text-xs text-muted">{t("prompt_footer")}</p>
      </div>
    </div>
  );
}
