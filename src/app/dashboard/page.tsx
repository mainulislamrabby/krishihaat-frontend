import type { Metadata } from "next";
import { RoleDashboardPlaceholder } from "@/components/dashboard/role-dashboard-placeholder";

export const metadata: Metadata = {
  title: "Dashboard | KrishiHaat",
  description:
    "Your KrishiHaat buyer dashboard — pre-orders and reserved harvest batches.",
};

export default function DashboardPage() {
  return <RoleDashboardPlaceholder role="user" />;
}
