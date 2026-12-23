import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { toSessionUser } from "@/lib/auth-user";
import { OperatorOverview } from "@/components/dashboard/operator/operator-overview";

export const metadata: Metadata = {
  title: "Overview",
  description: "Operator overview — batches, sales, and revenue.",
};

export const dynamic = "force-dynamic";

export default async function OperatorOverviewPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = toSessionUser(session?.user);
  if (!user || user.role !== "operator") redirect("/login?redirect=/dashboard/operator");
  return <OperatorOverview isVerified={user.isVerified} operatorName={user.name || user.email} />;
}
