import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

/**
 * Better Auth React client.
 *
 * `baseURL` intentionally defaults to `undefined`, which makes the client use
 * the same-origin `/api/auth` base path — it therefore works on any port
 * (dev server, preview builds, production) without hardcoding a host.
 * Set `NEXT_PUBLIC_BETTER_AUTH_URL` only when the auth API lives on a
 * different origin than the page.
 *
 * `jwtClient()` mirrors the server-side JWT plugin so the client knows
 * about the plugin's endpoints (notably `GET /token`, used by
 * `src/lib/api.ts` to obtain Bearer tokens).
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
  plugins: [jwtClient()],
});
