import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ROLE_DASHBOARD_HREF, toSessionUser } from "@/lib/auth-user";
import { AdminDashboardShell } from "@/components/dashboard/admin/admin-dashboard-shell";

export const metadata: Metadata = {
  title: {
    default: "Admin Dashboard | KrishiHaat",
    template: "%s | KrishiHaat",
  },
  description: "Platform administration for KrishiHaat.",
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = toSessionUser(session?.user);

  if (!user) {
    redirect("/login?redirect=/dashboard/admin");
  }

  if (user.role !== "admin") {
    redirect(ROLE_DASHBOARD_HREF[user.role]);
  }

  return <AdminDashboardShell user={user}>{children}</AdminDashboardShell>;
}
