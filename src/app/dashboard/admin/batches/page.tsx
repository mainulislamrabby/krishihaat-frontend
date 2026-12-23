import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { toSessionUser } from "@/lib/auth-user";
import { AdminBatches } from "@/components/dashboard/admin/admin-batches";

export const metadata: Metadata = {
  title: "All Batches",
  description: "Admin read-only view of all harvest batches.",
};

export const dynamic = "force-dynamic";

export default async function AdminBatchesPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = toSessionUser(session?.user);
  if (!user || user.role !== "admin") redirect("/login?redirect=/dashboard/admin/batches");
  return <AdminBatches />;
}
