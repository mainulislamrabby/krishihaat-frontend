import { authClient } from "@/lib/auth-client";

/**
 * Reusable API request helpers for talking to the KrishiHaat Express
 * backend with Better Auth JWTs.
 *
 * - `apiFetch`   → protected requests: obtains a JWT via Better Auth's
 *                  official `GET /token` endpoint and sends it as
 *                  `Authorization: Bearer <token>`. String bodies default to
 *                  `Content-Type: application/json`. Tokens are never
 *                  hardcoded and never placed in URLs.
 * - `publicFetch`→ public requests: no Authorization header, so anonymous
 *                  visitors never need a session.
 *
 * Tokens live for 15 minutes (configured in `src/lib/auth.ts`). When a
 * token turns out to be expired or invalid (backend answers 401), the
 * request is retried exactly once with a freshly issued token before an
 * `ApiAuthError` is thrown, so callers can prompt the user to log in
 * again. The Better Auth session itself (cookies, navbar state, logout)
 * is untouched by these helpers.
 */

/** Base URL of the Express backend (no trailing slash). */
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000"
).replace(/\/+$/, "");

/**
 * Thrown when a request cannot be authenticated: no session/token
 * (`AUTH_REQUIRED`) or the backend rejected the token even after a
 * refresh (`SESSION_EXPIRED`). Carries the HTTP status (always 401).
 */
export class ApiAuthError extends Error {
  readonly status: number;
  readonly reason: "AUTH_REQUIRED" | "SESSION_EXPIRED";

  constructor(reason: "AUTH_REQUIRED" | "SESSION_EXPIRED") {
    super(
      reason === "AUTH_REQUIRED"
        ? "You need to be logged in to do that."
        : "Your session expired. Please log in again.",
    );
    this.name = "ApiAuthError";
    this.status = 401;
    this.reason = reason;
  }
}

/**
 * Obtain a short-lived JWT from Better Auth's official plugin endpoint
 * (`GET /api/auth/token`). Requires an active session cookie; returns
 * `null` when the visitor is not signed in.
 */
export async function getAuthToken(): Promise<string | null> {
  const { data, error } = await authClient.$fetch<{ token: string }>(
    "/token",
    { method: "GET" },
  );
  if (error || !data?.token) return null;
  return data.token;
}

type FetchInit = RequestInit & {
  /** Set to false to disable the one-shot retry with a fresh token. */
  retryOnUnauthorized?: boolean;
};

/**
 * Perform an authenticated request against the backend.
 *
 * Usage (future protected modules):
 * ```ts
 * const res = await apiFetch("/api/orders", { method: "POST", body });
 * if (res instanceof Response && !res.ok) { ... }
 * ```
 *
 * Throws `ApiAuthError` when no session exists or the token stays
 * invalid after one refresh; otherwise resolves with the raw `Response`
 * so callers can apply their own status handling.
 */
export async function apiFetch(
  path: string,
  init: FetchInit = {},
): Promise<Response> {
  const { retryOnUnauthorized = true, headers, ...rest } = init;

  const token = await getAuthToken();
  if (!token) throw new ApiAuthError("AUTH_REQUIRED");

  const send = (bearer: string) => {
    const requestHeaders: Record<string, string> = {
      ...(headers as Record<string, string> | undefined),
      Authorization: `Bearer ${bearer}`,
    };
    // Browser fetch defaults to text/plain;charset=UTF-8 for string bodies,
    // which express.json() does not parse (leaving req.body undefined).
    // Default JSON bodies to application/json unless the caller opted out.
    if (
      typeof rest.body === "string" &&
      !Object.keys(requestHeaders).some(
        (key) => key.toLowerCase() === "content-type",
      )
    ) {
      requestHeaders["Content-Type"] = "application/json";
    }
    return fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: requestHeaders,
    });
  };

  let response = await send(token);

  // Expired/invalid token → refresh once and retry, then give up.
  if (response.status === 401 && retryOnUnauthorized) {
    const fresh = await getAuthToken();
    if (!fresh) throw new ApiAuthError("SESSION_EXPIRED");
    response = await send(fresh);
    if (response.status === 401) throw new ApiAuthError("SESSION_EXPIRED");
  }

  return response;
}

/**
 * Perform a public request against the backend — no session, no
 * Authorization header, no token fetch.
 */
export async function publicFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  return fetch(`${API_BASE_URL}${path}`, init);
}
