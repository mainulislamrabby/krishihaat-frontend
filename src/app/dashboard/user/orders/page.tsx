import type { Metadata } from "next";
import { UserOrders } from "@/components/dashboard/user/user-orders";

export const metadata: Metadata = {
  title: "My Orders",
  description: "View and track your KrishiHaat harvest pre-orders.",
};

export default function UserOrdersPage() {
  return <UserOrders />;
}
