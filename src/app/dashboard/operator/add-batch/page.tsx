import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { toSessionUser } from "@/lib/auth-user";
import { AddBatchForm } from "@/components/dashboard/operator/add-batch-form";

export const metadata: Metadata = {
  title: "Add Batch",
  description: "Publish a new harvest batch for pre-order.",
};

export const dynamic = "force-dynamic";

export default async function AddBatchPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = toSessionUser(session?.user);
  if (!user || user.role !== "operator") redirect("/login?redirect=/dashboard/operator/add-batch");
  return <AddBatchForm isVerified={user.isVerified} operatorName={user.name} operatorEmail={user.email} farmName={user.farmName} />;
}
