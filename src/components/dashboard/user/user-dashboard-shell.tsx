"use client";

import { usePathname } from "next/navigation";
import type { SessionUser } from "@/lib/auth-user";
import { DashboardShell, USER_NAV_ITEMS } from "@/components/dashboard/dashboard-shell";

export function UserDashboardShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const title =
    pathname === "/dashboard/user/orders"
      ? "My Orders"
      : pathname === "/dashboard/user/payments"
        ? "Payment History"
        : "Buyer Dashboard";
  const subtitle =
    pathname === "/dashboard/user/orders"
      ? "Track your harvest pre-orders"
      : pathname === "/dashboard/user/payments"
        ? "Your payment records"
        : "Track your pre-orders and payments";

  return (
    <DashboardShell user={user} navItems={USER_NAV_ITEMS} title={title} subtitle={subtitle}>
      {children}
    </DashboardShell>
  );
}
