import type { Metadata } from "next";
import { RoleDashboardPlaceholder } from "@/components/dashboard/role-dashboard-placeholder";

export const metadata: Metadata = {
  title: "Operator | KrishiHaat",
  description:
    "Your KrishiHaat operator workspace — publish and manage harvest batches.",
};

export default function OperatorPage() {
  return <RoleDashboardPlaceholder role="operator" />;
}
