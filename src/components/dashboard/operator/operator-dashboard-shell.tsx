"use client";

import { usePathname } from "next/navigation";
import type { SessionUser } from "@/lib/auth-user";
import { DashboardShell, OPERATOR_NAV_ITEMS } from "@/components/dashboard/dashboard-shell";

export function OperatorDashboardShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const title =
    pathname === "/dashboard/operator/add-batch"
      ? "Add Batch"
      : pathname.startsWith("/dashboard/operator/my-batches/") && pathname !== "/dashboard/operator/my-batches"
        ? "Batch Orders"
        : pathname === "/dashboard/operator/my-batches"
          ? "My Batches"
          : "Operator Overview";

  const subtitle =
    pathname === "/dashboard/operator/add-batch"
      ? "Publish a new harvest batch for pre-order"
      : pathname.startsWith("/dashboard/operator/my-batches/") && pathname !== "/dashboard/operator/my-batches"
        ? "Orders for this harvest batch"
        : pathname === "/dashboard/operator/my-batches"
          ? "Manage your harvest batch listings"
          : "Your farm-to-home batch performance";

  return (
    <DashboardShell user={user} navItems={OPERATOR_NAV_ITEMS} title={title} subtitle={subtitle}>
      {children}
    </DashboardShell>
  );
}
