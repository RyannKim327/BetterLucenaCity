import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

/**
 * Reads the Supabase access token from cookies set by Supabase OAuth/SSR.
 * Supports both single and chunked cookie formats:
 *   - sb-<ref>-auth-token
 *   - sb-<ref>-auth-token.0, sb-<ref>-auth-token.1, ...
 */

function getSupabaseAccessToken(): string | null {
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

export default api;
