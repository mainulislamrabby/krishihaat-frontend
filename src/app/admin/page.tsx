import type { Metadata } from "next";
import { RoleDashboardPlaceholder } from "@/components/dashboard/role-dashboard-placeholder";

export const metadata: Metadata = {
  title: "Admin | KrishiHaat",
  description: "KrishiHaat platform administration console.",
};

export default function AdminPage() {
  return <RoleDashboardPlaceholder role="admin" />;
}
