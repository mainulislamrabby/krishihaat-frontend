import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { toSessionUser } from "@/lib/auth-user";
import { BatchOrders } from "@/components/dashboard/operator/batch-orders";

export const metadata: Metadata = {
  title: "Batch Orders",
  description: "Orders for a harvest batch.",
};

export const dynamic = "force-dynamic";

export default async function BatchOrdersPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = toSessionUser(session?.user);
  if (!user || user.role !== "operator") redirect("/login?redirect=/dashboard/operator/my-batches");
  const { id } = await params;
  return <BatchOrders batchId={id} />;
}
