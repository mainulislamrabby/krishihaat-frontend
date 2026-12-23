import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { toSessionUser } from "@/lib/auth-user";
import { MyBatches } from "@/components/dashboard/operator/my-batches";

export const metadata: Metadata = {
  title: "My Batches",
  description: "Manage your harvest batch listings.",
};

export const dynamic = "force-dynamic";

export default async function MyBatchesPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = toSessionUser(session?.user);
  if (!user || user.role !== "operator") redirect("/login?redirect=/dashboard/operator/my-batches");
  return <MyBatches isVerified={user.isVerified} />;
}
