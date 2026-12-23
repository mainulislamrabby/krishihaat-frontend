import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ROLE_DASHBOARD_HREF, toSessionUser } from "@/lib/auth-user";

export const dynamic = "force-dynamic";

/**
 * /dashboard entry point.
 * - logged out -> /login?redirect=/dashboard/user
 * - buyer -> /dashboard/user (Task 17)
 * - operator/admin -> their own area
 *
 * This preserves older links that point at /dashboard while making the
 * real buyer dashboard live at /dashboard/user.
 */
export default async function DashboardEntryPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const user = toSessionUser(session?.user);

  if (!user) {
    redirect("/login?redirect=/dashboard/user");
  }

  if (user.role === "user") {
    redirect("/dashboard/user");
  }

  redirect(ROLE_DASHBOARD_HREF[user.role]);
}
