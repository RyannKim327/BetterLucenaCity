import { Link } from "react-router";
import { useLocale } from "@/components/theme/locale-provider";

export default function NotFoundPage() {
  const { t } = useLocale();
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="text-sm font-medium uppercase tracking-widest text-primary">404</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
        {t("not_found")}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">{t("not_found_text")}</p>
      <Link
        to="/"
        className="mt-8 inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary/90"
      >
        {t("go_home")}
      </Link>
    </div>
  );
}
