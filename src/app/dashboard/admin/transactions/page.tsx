import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { toSessionUser } from "@/lib/auth-user";
import { AdminTransactions } from "@/components/dashboard/admin/admin-transactions";

export const metadata: Metadata = {
  title: "Transactions",
  description: "Admin payment transactions and valid revenue.",
};

export const dynamic = "force-dynamic";

export default async function AdminTransactionsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = toSessionUser(session?.user);
  if (!user || user.role !== "admin") redirect("/login?redirect=/dashboard/admin/transactions");
  return <AdminTransactions />;
}
