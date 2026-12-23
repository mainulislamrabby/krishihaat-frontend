import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { toSessionUser } from "@/lib/auth-user";
import { AdminCrops } from "@/components/dashboard/admin/admin-crops";

export const metadata: Metadata = {
  title: "Crops",
  description: "Admin crop catalog management.",
};

export const dynamic = "force-dynamic";

export default async function AdminCropsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = toSessionUser(session?.user);
  if (!user || user.role !== "admin") redirect("/login?redirect=/dashboard/admin/crops");
  return <AdminCrops />;
}
