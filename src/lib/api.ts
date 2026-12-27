import { authClient } from "@/lib/auth-client";

/**
 * Shared authenticated API helper for the KrishiHaat Express backend.
 *
 * - `apiFetch`   → protected requests: obtains a short-lived JWT via Better
 *                  Auth's official `GET /token` endpoint and sends it as
 *                  `Authorization: Bearer <token>`. Concurrent callers share a
 *                  single in-flight token issuance (no refresh races), and the
 *                  token is cached until 60 seconds before its `exp`.
 * - `publicFetch`→ public requests: no Authorization header and no token fetch.
 *
 * Authentication errors are distinct from authorization (403) and transport
 * errors: `ApiAuthError` is thrown ONLY for authentication failures, with a
 * reason that callers can use to decide between showing an error and
 * redirecting to login. A valid Better Auth session whose backend token is
 * rejected (e.g. issuer/audience or JWKS mismatch) is NOT reported as an
 * expired session.
 */

/** Base URL of the Express backend (no trailing slash). */
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000"
).replace(/\/+$/, "");

export type ApiAuthReason =
  | "AUTH_REQUIRED"
  | "SESSION_EXPIRED"
  | "TOKEN_UNAVAILABLE"
  | "AUTH_INVALID";

const DEFAULT_AUTH_MESSAGES: Record<ApiAuthReason, string> = {
  AUTH_REQUIRED: "You need to be logged in to do that.",
  SESSION_EXPIRED: "Your session expired. Please log in again.",
  TOKEN_UNAVAILABLE: "Could not obtain an authentication token. Please try again.",
  AUTH_INVALID: "We couldn't verify your session with the server. Please try again.",
};

/** Thrown ONLY for authentication failures (HTTP 401 / missing token). */
export class ApiAuthError extends Error {
  readonly status = 401;
  readonly reason: ApiAuthReason;

  constructor(reason: ApiAuthReason, message?: string) {
    super(message || DEFAULT_AUTH_MESSAGES[reason]);
    this.name = "ApiAuthError";
    this.reason = reason;
  }
}

/** True when the user should be sent to /login to recover. */
export function requiresLogin(err: unknown): boolean {
  return (
    err instanceof ApiAuthError &&
    (err.reason === "AUTH_REQUIRED" || err.reason === "SESSION_EXPIRED")
  );
}

type TokenCache = { token: string; expiresAt: number };

/** 60-second proactive refresh margin for 15-minute JWTs. */
const REFRESH_MARGIN_MS = 60_000;

let tokenCache: TokenCache | null = null;
let tokenInFlight: Promise<string> | null = null;

/** Clear the cached JWT (e.g. on logout or after session/account updates). */
export function clearAuthTokenCache(): void {
  tokenCache = null;
  tokenInFlight = null;
}

/**
 * Better Auth broadcasts `$sessionSignal` on sign-in, sign-out, sign-up,
 * update-user and session revocation. Clearing the cached JWT here prevents a
 * previous account's (or previous role's) token from being sent after a role
 * switch — the shared root cause of Buyer/Operator failures following an Admin
 * session in the same browser tab.
 */
authClient.$store.listen("$sessionSignal", () => {
  clearAuthTokenCache();
});

/**
 * Read `exp` from the JWT payload for client-side cache timing only.
 * This value is NEVER trusted for authorization — the backend verifies
 * signature, issuer, audience and expiry on every request.
 */
function readTokenExpiryMs(token: string): number {
  try {
    const part = token.split(".")[1];
    if (!part) return 0;
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const json =
      typeof atob === "function"
        ? atob(base64)
        : Buffer.from(base64, "base64").toString("utf8");
    const payload = JSON.parse(json) as { exp?: unknown };
    return typeof payload.exp === "number" ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

/**
 * Obtain a short-lived JWT from Better Auth's official plugin endpoint
 * (`GET /api/auth/token`). Requires an active session cookie.
 *
 * - HTTP 401 from `/token` means there is no valid Better Auth session.
 * - Any other failure (5xx, JWKS/decryption error, malformed response) means
 *   the user IS signed in but token issuance failed — never mislabeled as
 *   an expired session.
 */
async function issueAuthToken(): Promise<string> {
  try {
    const { data, error } = await authClient.$fetch<{ token: string }>(
      "/token",
      { method: "GET" },
    );
    if (error?.status === 401) {
      clearAuthTokenCache();
      throw new ApiAuthError("AUTH_REQUIRED");
    }
    if (error || typeof data?.token !== "string" || !data.token) {
      throw new ApiAuthError("TOKEN_UNAVAILABLE");
    }
    return data.token;
  } catch (err) {
    if (err instanceof ApiAuthError) throw err;
    throw new ApiAuthError("TOKEN_UNAVAILABLE");
  }
}

/**
 * Single-flight token acquisition. Concurrent dashboard requests share one
 * `/token` call; a forced refresh bypasses the cache but still dedupes.
 */
export async function getAuthToken(forceRefresh = false): Promise<string> {
  if (!forceRefresh && tokenCache && tokenCache.expiresAt > Date.now() + REFRESH_MARGIN_MS) {
    return tokenCache.token;
  }
  if (tokenInFlight) return tokenInFlight;

  tokenInFlight = issueAuthToken()
    .then((token) => {
      const expiresAt = readTokenExpiryMs(token);
      tokenCache = expiresAt > 0 ? { token, expiresAt } : null;
      return token;
    })
    .finally(() => {
      tokenInFlight = null;
    });

  return tokenInFlight;
}

type FetchInit = RequestInit & {
  /** Set to false to disable the one-shot retry with a fresh token. */
  retryOnUnauthorized?: boolean;
};

/**
 * Perform an authenticated request against the backend.
 * Resolves with the raw `Response`, except for authentication failures where
 * an `ApiAuthError` is thrown. HTTP 403 (authorization) and 4xx/5xx responses
 * are returned untouched so callers can display the server's message without
 * logging the user out.
 */
export async function apiFetch(
  path: string,
  init: FetchInit = {},
): Promise<Response> {
  const { retryOnUnauthorized = true, headers, ...rest } = init;

  const send = (bearer: string) => {
    const requestHeaders: Record<string, string> = {
      ...(headers as Record<string, string> | undefined),
      Authorization: `Bearer ${bearer}`,
    };
    // Browser fetch defaults to text/plain;charset=UTF-8 for string bodies,
    // which express.json() does not parse (leaving req.body undefined).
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

  const token = await getAuthToken();
  let response = await send(token);

  if (response.status === 401 && retryOnUnauthorized) {
    // Clear potentially stale token and force a fresh single-flight issuance.
    clearAuthTokenCache();
    let fresh: string | null = null;
    try {
      fresh = await getAuthToken(true);
    } catch (err) {
      if (err instanceof ApiAuthError && err.reason === "TOKEN_UNAVAILABLE") {
        throw err;
      }
      throw new ApiAuthError("SESSION_EXPIRED");
    }
    if (!fresh) throw new ApiAuthError("SESSION_EXPIRED");
    response = await send(fresh);

    if (response.status === 401) {
      // A freshly issued JWT was still rejected. Check whether the Better Auth
      // session itself is still valid before classifying the failure.
      let sessionAlive = false;
      try {
        const { data } = await authClient.getSession();
        sessionAlive = Boolean(data?.user);
      } catch {
        sessionAlive = false;
      }
      if (!sessionAlive) throw new ApiAuthError("SESSION_EXPIRED");
      const body = (await response.json().catch(() => null)) as
        | { message?: unknown }
        | null;
      const serverMessage =
        body && typeof body.message === "string" ? body.message : undefined;
      throw new ApiAuthError("AUTH_INVALID", serverMessage);
    }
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
