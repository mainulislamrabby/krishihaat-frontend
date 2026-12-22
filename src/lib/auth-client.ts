import { createAuthClient } from "better-auth/react";

/**
 * Better Auth React client.
 *
 * `baseURL` intentionally defaults to `undefined`, which makes the client use
 * the same-origin `/api/auth` base path — it therefore works on any port
 * (dev server, preview builds, production) without hardcoding a host.
 * Set `NEXT_PUBLIC_BETTER_AUTH_URL` only when the auth API lives on a
 * different origin than the page.
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
});
