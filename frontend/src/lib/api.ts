import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

/**
 * Reads the Supabase access token from cookies set by Supabase OAuth/SSR.
 * Supports both single and chunked cookie formats:
 *   - sb-<ref>-auth-token
 *   - sb-<ref>-auth-token.0, sb-<ref>-auth-token.1, ...
 */

export function getSupabaseAccessToken(): string | null {
  if (typeof document === "undefined") return null;

  const cookies = document.cookie ? document.cookie.split("; ") : [];
  const authCookies = cookies
    .map((cookie) => {
      const eqIndex = cookie.indexOf("=");
      if (eqIndex === -1) return null;
      return {
        name: cookie.slice(0, eqIndex),
        value: cookie.slice(eqIndex + 1),
      };
    })
    .filter(
      (cookie): cookie is { name: string; value: string } =>
        cookie !== null && /^sb-.*-auth-token(\.\d+)?$/.test(cookie.name),
    );

  if (authCookies.length === 0) return null;

  // Reassemble chunked cookies in order (base name first, then .0, .1, ...)
  authCookies.sort((a, b) => {
    const aMatch = a.name.match(/\.(\d+)$/);
    const bMatch = b.name.match(/\.(\d+)$/);
    const aIndex = aMatch ? Number(aMatch[1]) : -1;
    const bIndex = bMatch ? Number(bMatch[1]) : -1;
    return aIndex - bIndex;
  });

  const raw = authCookies.map((cookie) => cookie.value).join("");
  const decoded = decodeURIComponent(raw);

  // Supabase SSR cookies may be prefixed with "base64-"
  const json = decoded.startsWith("base64-")
    ? (() => {
      try {
        return atob(decoded.slice("base64-".length));
      } catch {
        return null;
      }
    })()
    : decoded;

  if (!json) return null;

  try {
    const session = JSON.parse(json) as {
      access_token?: string;
      currentSession?: { access_token?: string };
    };
    return session.access_token ?? session.currentSession?.access_token ?? null;
  } catch {
    return null;
  }
}

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // send cookies (including Supabase OAuth cookies)
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach Supabase access token as Bearer token for backend auth middleware.
api.interceptors.request.use((config) => {
  const token = getSupabaseAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getSessionRole(): string | null {
  const token = getSupabaseAccessToken();
  if (!token) return null;

  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))) as {
      user_metadata?: { role?: string };
      app_metadata?: { role?: string };
      role?: string;
    };
    return (
      payload.user_metadata?.role ??
      payload.app_metadata?.role ??
      payload.role ??
      null
    );
  } catch {
    return null;
  }
}

function getSupabaseCookieName(): string {
  const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, "");
  if (supabaseUrl) {
    try {
      const ref = new URL(supabaseUrl).hostname.split(".")[0];
      if (ref) return `sb-${ref}-auth-token`;
    } catch {
      // fall through
    }
  }
  return "sb-auth-token";
}

export function consumeSupabaseHashSession(): boolean {
  if (typeof window === "undefined") return false;

  const hash = window.location.hash.startsWith("#")
    ? window.location.hash.slice(1)
    : "";
  if (!hash) return false;

  const params = new URLSearchParams(hash);
  const accessToken = params.get("access_token");
  if (!accessToken) return false;

  const expiresInRaw = Number(params.get("expires_in") ?? "3600");
  const expiresIn =
    Number.isFinite(expiresInRaw) && expiresInRaw > 0 ? expiresInRaw : 3600;
  const session = JSON.stringify({
    access_token: accessToken,
    refresh_token: params.get("refresh_token") ?? undefined,
    expires_in: expiresIn,
    expires_at: Math.floor(Date.now() / 1000) + expiresIn,
    token_type: params.get("token_type") ?? "bearer",
  });

  const secure = window.location.protocol === "https:" ? "; secure" : "";
  const cookieName = getSupabaseCookieName();
  document.cookie = `${cookieName}=${encodeURIComponent(session)}; path=/; max-age=${expiresIn}; samesite=lax${secure}`;

  const url = new URL(window.location.href);
  url.hash = "";
  window.history.replaceState(null, "", url.toString());
  return true;
}

export function isLoggedIn(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie.split("; ").some((cookie) => {
    const name = cookie.slice(0, cookie.indexOf("="));
    return /^sb-.*-auth-token(\.\d+)?$/.test(name) || name === "sb-auth-token";
  });
}

export default api;
