import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { toSessionUser } from "@/lib/auth-user";
import { AdminOverview } from "@/components/dashboard/admin/admin-overview";

export const metadata: Metadata = {
  title: "Overview",
  description: "Admin overview - platform statistics and valid revenue.",
};

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = toSessionUser(session?.user);
  if (!user || user.role !== "admin") redirect("/login?redirect=/dashboard/admin");
  return <AdminOverview adminName={user.name || user.email} />;
}
