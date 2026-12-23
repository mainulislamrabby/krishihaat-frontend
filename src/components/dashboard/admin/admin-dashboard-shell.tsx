"use client";

import { usePathname } from "next/navigation";
import type { SessionUser } from "@/lib/auth-user";
import { ADMIN_NAV_ITEMS, DashboardShell } from "@/components/dashboard/dashboard-shell";

const TITLES: Record<string, { title: string; subtitle: string }> = {
  "/dashboard/admin": {
    title: "Admin Overview",
    subtitle: "Platform-wide activity and valid payment revenue",
  },
  "/dashboard/admin/crops": {
    title: "Crop Management",
    subtitle: "Manage crop master data used in harvest batches",
  },
  "/dashboard/admin/users": {
    title: "User Management",
    subtitle: "Review accounts and operator verification requests",
  },
  "/dashboard/admin/batches": {
    title: "All Batches",
    subtitle: "Read-only view of every harvest batch on the platform",
  },
  "/dashboard/admin/transactions": {
    title: "Transactions",
    subtitle: "Real payment records and valid revenue",
  },
};

export function AdminDashboardShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const meta = TITLES[pathname] ?? TITLES["/dashboard/admin"];

  return (
    <DashboardShell user={user} navItems={ADMIN_NAV_ITEMS} title={meta.title} subtitle={meta.subtitle}>
      {children}
    </DashboardShell>
  );
}
