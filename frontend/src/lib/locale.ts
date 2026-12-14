export type Locale = "en" | "tl";

export const LOCALE_STORAGE_KEY = "betterlucena-locale";
export const DEFAULT_LOCALE: Locale = "en";

export function isLocale(value: string | null): value is Locale {
  return value === "en" || value === "tl";
}

export function getStoredLocale(): Locale | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isLocale(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function getLocale(): Locale {
  return getStoredLocale() ?? DEFAULT_LOCALE;
}

export function setLocale(locale: Locale) {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Storage can be unavailable (private mode); language still applies in-app.
  }
}
