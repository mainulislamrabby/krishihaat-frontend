import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { resolvePostAuthTarget, toSessionUser } from "@/lib/auth-user";

export const dynamic = "force-dynamic";

/**
 * Landing point after Google sign-in. Better Auth always returns to
 * `/api/auth/callback/google`, which honours the `callbackURL` we sent — this
 * page then resolves where the user should actually go: the page they
 * originally wanted (safe `?to=` target) or their role dashboard.
 */
export default async function AuthRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ to?: string | string[] }>;
}) {
  const { to } = await searchParams;
  const intended = Array.isArray(to) ? to[0] : to;

  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const user = toSessionUser(session?.user);

  if (!user) {
    // Not signed in (declined consent, cancelled flow, expired state…).
    redirect("/login");
  }

  redirect(resolvePostAuthTarget(intended, user.role));
}
