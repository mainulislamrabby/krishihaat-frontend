import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { toSessionUser } from "@/lib/auth-user";
import { AdminUsers } from "@/components/dashboard/admin/admin-users";

export const metadata: Metadata = {
  title: "Users",
  description: "Admin user and operator verification management.",
};

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = toSessionUser(session?.user);
  if (!user || user.role !== "admin") redirect("/login?redirect=/dashboard/admin/users");
  return <AdminUsers adminId={user.id} />;
}
