import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { useLocale } from "@/components/theme/locale-provider";
import { ShimmerCard } from "@/components/ui/shimmer";
import { api, consumeSupabaseHashSession, getSessionRole, isLoggedIn } from "@/lib/api";

type Contributor = {
  id?: string | number;
  username?: string;
  name?: string;
  avatar_url?: string;
  avatar?: string;
  role?: string;
  github?: string;
  url?: string;
};

type Provider = "google" | "github";

const PROVIDERS: { id: Provider; label: string }[] = [
  { id: "google", label: "Continue with Google" },
  { id: "github", label: "Continue with GitHub" },
];

const ICONS: Record<Provider, string> = {
  google:
    "M21.35 11.1h-9.18v2.97h5.27c-.23 1.4-1.62 4.1-5.27 4.1a5.92 5.92 0 0 1 0-11.84c1.66 0 2.78.71 3.42 1.32l2.33-2.25C17.4 3.4 15.6 2.5 13.17 2.5a8.42 8.42 0 1 0 8.18 10.6z",
  github:
    "M12 1.5A10.5 10.5 0 0 0 8.68 22c.53.1.72-.23.72-.5v-1.8c-2.92.63-3.54-1.4-3.54-1.4-.48-1.22-1.17-1.55-1.17-1.55-.95-.65.08-.64.08-.64 1.06.08 1.61 1.09 1.61 1.09.94 1.6 2.46 1.14 3.06.87.1-.68.37-1.14.67-1.4-2.33-.27-4.78-1.17-4.78-5.18 0-1.15.41-2.08 1.08-2.82-.11-.27-.47-1.34.1-2.79 0 0 .88-.28 2.88 1.07a9.9 9.9 0 0 1 5.24 0c2-1.35 2.88-1.07 2.88-1.07.57 1.45.21 2.52.1 2.79.68.74 1.08 1.67 1.08 2.82 0 4.02-2.45 4.9-4.79 5.16.38.33.71.97.71 1.96v2.9c0 .28.19.61.73.5A10.5 10.5 0 0 0 12 1.5z",
};

function normalize(list: unknown): Contributor[] {
  if (!Array.isArray(list)) return [];
  return list.map((item) => {
    const r = (item ?? {}) as Record<string, unknown>;
    return {
      id:
        (r.id as string | number | undefined) ??
        (r.username as string | undefined),
      username:
        (r.username as string | undefined) ??
        (r.login as string | undefined) ??
        (r.name as string | undefined),
      name:
        (r.name as string | undefined) ??
        (r.full_name as string | undefined) ??
        (r.username as string | undefined),
      avatar_url:
        (r.avatar_url as string | undefined) ??
        (r.avatar as string | undefined) ??
        (r.photo as string | undefined),
      role: (r.role as string | undefined) ?? (r.title as string | undefined),
      github:
        (r.github as string | undefined) ??
        (r.html_url as string | undefined) ??
        (r.url as string | undefined),
      url:
        (r.profile_url as string | undefined) ??
        (r.website as string | undefined),
    };
  });
}

function signInWithProvider(provider: Provider) {
  const supabaseUrl = (
    import.meta.env.VITE_SUPABASE_URL as string | undefined
  )?.replace(/\/$/, "");
  if (!supabaseUrl) {
    window.alert("Sign-in is not configured yet (missing VITE_SUPABASE_URL).");
    return;
  }
  // Use a path (not a hash) so Supabase OAuth token fragments are not clobbered.
  const redirectTo = `${window.location.origin}/contributors`;
  const url = `${supabaseUrl}/auth/v1/authorize?provider=${encodeURIComponent(provider)}&redirect_to=${encodeURIComponent(redirectTo)}`;
  window.location.href = url;
}

const ROLE_LABELS: Record<string, string> = {
  head_maintainer: "Head Maintainer",
  maintainer: "Maintainer",
  data_validator: "Data Validator",
  data_controller: "Data Controller",
  data_collector: "Data Collaborator",
  tester: "Tester",
};

export default function ContributorsPage() {
  const { t } = useLocale();
  const [items, setItems] = useState<Contributor[] | null>(null);
  const [loading, setLoading] = useState<Provider | null>(null);
  // Capture Supabase OAuth hash tokens on first render (SPA has no supabase-js client).
  useState(() => consumeSupabaseHashSession());
  const loggedIn = isLoggedIn();
  const role = getSessionRole();
  const roleLabel = role ? (ROLE_LABELS[role] ?? "Contributor") : null;

  useEffect(() => {
    let mounted = true;
    api
      .get("/api/contributors")
      .then((res) => {
        if (!mounted) return;
        const payload = res.data;
        const list = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
            ? payload.data
            : [];
        setItems(normalize(list));
      })
      .catch(() => mounted && setItems([]));
    return () => {
      mounted = false;
    };
  }, []);

  function handleSignIn(provider: Provider) {
    setLoading(provider);
    signInWithProvider(provider);
  }

  return (
    <div className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("home")}
        </Link>

        <header className="mt-8">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">
            Community
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Contributors
          </h1>
          <p className="mt-4 text-muted">
            BetterLucena.org is built by volunteers. Join us in making public
            information more accessible for every Lucenahin.
          </p>

          <div className="mt-6 rounded-xl border border-border bg-surface p-5">
            {loggedIn ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-foreground">
                    You're signed in
                  </p>
                  {roleLabel && (
                    <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                      {roleLabel}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-muted">
                  You can now access the contribute page.
                </p>
                <div className="mt-4">
                  <Link
                    to="/contribute"
                    className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-white transition hover:opacity-90"
                  >
                    Go to contribute
                  </Link>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-foreground">
                  Join the community
                </p>
                <p className="mt-1 text-sm text-muted">
                  Sign in to contribute and help keep Lucena's public information
                  accurate and open.
                </p>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  {PROVIDERS.map((provider) => (
                    <button
                      key={provider.id}
                      type="button"
                      onClick={() => handleSignIn(provider.id)}
                      disabled={loading !== null}
                      className="inline-flex h-11 items-center justify-center gap-3 rounded-lg border border-border bg-background px-5 text-sm font-medium text-foreground transition hover:border-primary/40 hover:bg-surface disabled:opacity-70"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="h-5 w-5"
                        aria-hidden="true"
                      >
                        <path fill="currentColor" d={ICONS[provider.id]} />
                      </svg>
                      {loading === provider.id ? "Redirecting..." : provider.label}
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-xs text-muted">
                  By signing in, you agree to contribute responsibly and follow the
                  project's community guidelines.
                </p>
              </>
            )}
          </div>
        </header>

        {items === null && (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <ShimmerCard key={i} lines={2} />
            ))}
          </div>
        )}

        {items !== null && items.length === 0 && (
          <div className="mt-10 rounded-xl border border-border bg-surface p-6">
            <p className="text-sm text-muted">
              Contributor profiles will appear here once they are available. In
              the meantime, you can join the project on GitHub.
            </p>
            <a
              href="https://github.com/RyannKim327/BetterLucenaCity"
              target="_blank"
              rel="noreferrer noopener"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              <ExternalLink className="h-4 w-4" aria-hidden />
              github.com/RyannKim327/BetterLucenaCity
            </a>
          </div>
        )}

        {items !== null && items.length > 0 && (
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((c, i) => {
              const name = c.name || c.username || "Contributor";
              const handle = c.username;
              const href =
                c.github ||
                c.url ||
                (handle ? `https://github.com/${handle}` : undefined);
              const initials = name
                .split(" ")
                .filter(Boolean)
                .slice(0, 2)
                .map((p) => p[0]?.toUpperCase())
                .join("");
              const CardInner = (
                <div className="flex items-center gap-4 rounded-xl border border-border bg-surface p-5 transition hover:border-primary/40 hover:shadow-sm">
                  {c.avatar_url ? (
                    <img
                      src={c.avatar_url}
                      alt=""
                      className="h-12 w-12 rounded-full border border-border object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                      {initials || "C"}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                      {name}
                    </p>
                    <p className="truncate text-sm text-muted">
                      {c.role ||
                        (handle ? `@${handle}` : "Community contributor")}
                    </p>
                  </div>
                </div>
              );
              return (
                <li key={String(c.id ?? handle ?? i)}>
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="block"
                    >
                      {CardInner}
                    </a>
                  ) : (
                    CardInner
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
