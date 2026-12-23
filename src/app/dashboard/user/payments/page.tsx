import type { Metadata } from "next";
import { UserPayments } from "@/components/dashboard/user/user-payments";

export const metadata: Metadata = {
  title: "Payment History",
  description: "Your KrishiHaat payment records.",
};

export default function UserPaymentsPage() {
  return <UserPayments />;
}
