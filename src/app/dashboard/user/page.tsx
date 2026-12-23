import type { Metadata } from "next";
import { UserOverview } from "@/components/dashboard/user/user-overview";

export const metadata: Metadata = {
  title: "Overview",
  description: "Your KrishiHaat buyer overview — orders, active pre-orders, and spending.",
};

export default function UserDashboardOverviewPage() {
  return <UserOverview />;
}
