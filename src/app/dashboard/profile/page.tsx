import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { toSessionUser } from "@/lib/auth-user";
import { ProfileContent } from "@/components/dashboard/profile/profile-content";

export const metadata: Metadata = {
  title: "Profile | KrishiHaat",
  description: "View and update your KrishiHaat account profile.",
};

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const user = toSessionUser(session?.user);

  if (!user) {
    redirect("/login?redirect=/dashboard/profile");
  }

  return <ProfileContent user={user} />;
}
