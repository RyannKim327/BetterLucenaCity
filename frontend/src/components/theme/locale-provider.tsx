import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_LOCALE,
  getStoredLocale,
  setLocale as persistLocale,
  type Locale,
} from "@/lib/locale";
import { strFor } from "@/lib/strings";

type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  hasChosenLocale: boolean;
  t: (key: string) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(
    () => getStoredLocale() ?? DEFAULT_LOCALE,
  );
  const [hasChosenLocale, setHasChosenLocale] = useState<boolean>(
    () => getStoredLocale() !== null,
  );

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    setHasChosenLocale(true);
    persistLocale(next);
  }, []);

  // Bound to React state, so text updates as soon as the locale changes.
  const t = useCallback((key: string) => strFor(locale, key), [locale]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo(
    () => ({ locale, setLocale, hasChosenLocale, t }),
    [locale, setLocale, hasChosenLocale, t],
  );

  return <LocaleContext value={value}>{children}</LocaleContext>;
}

export function useLocale(): LocaleContextValue {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error("useLocale must be used within a <LocaleProvider>");
  }
  return context;
}
