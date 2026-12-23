import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ROLE_DASHBOARD_HREF, toSessionUser } from "@/lib/auth-user";
import { UserDashboardShell } from "@/components/dashboard/user/user-dashboard-shell";

export const metadata: Metadata = {
  title: {
    default: "Buyer Dashboard | KrishiHaat",
    template: "%s | KrishiHaat",
  },
  description: "Manage your KrishiHaat pre-orders and payments.",
};

export const dynamic = "force-dynamic";

export default async function UserDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const user = toSessionUser(session?.user);

  if (!user) {
    redirect("/login?redirect=/dashboard/user");
  }

  if (user.role !== "user") {
    // Authenticated but not a buyer — send to their own area. No access.
    redirect(ROLE_DASHBOARD_HREF[user.role]);
  }

  return <UserDashboardShell user={user}>{children}</UserDashboardShell>;
}
