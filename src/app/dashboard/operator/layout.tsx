import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ROLE_DASHBOARD_HREF, toSessionUser } from "@/lib/auth-user";
import { OperatorDashboardShell } from "@/components/dashboard/operator/operator-dashboard-shell";

export const metadata: Metadata = {
  title: {
    default: "Operator Dashboard | KrishiHaat",
    template: "%s | KrishiHaat",
  },
  description: "Manage your KrishiHaat harvest batches and orders.",
};

export const dynamic = "force-dynamic";

export default async function OperatorDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = toSessionUser(session?.user);

  if (!user) {
    redirect("/login?redirect=/dashboard/operator");
  }

  if (user.role !== "operator") {
    redirect(ROLE_DASHBOARD_HREF[user.role]);
  }

  return <OperatorDashboardShell user={user}>{children}</OperatorDashboardShell>;
}
