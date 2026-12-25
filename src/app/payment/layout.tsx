import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ROLE_DASHBOARD_HREF, toSessionUser } from "@/lib/auth-user";

/**
 * Result-route shell for `/payment/{success,fail,cancel}` (Task 14,
 * Step 6).
 *
 * The guard is server-side: result pages read the buyer's own orders and
 * payments from the authenticated backend, so an anonymous visitor is
 * sent to the login page first (and non-buyers to their own dashboard).
 * The URL section (`success` / `fail` / `cancel`) is only the gateway's
 * redirect target — each page derives the real state from backend data.
 */

export const metadata: Metadata = {
  title: {
    default: "Payment Result | KrishiHaat",
    template: "%s | KrishiHaat",
  },
  description:
    "Verified payment result for your KrishiHaat harvest pre-order.",
};

export const dynamic = "force-dynamic";

export default async function PaymentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const user = toSessionUser(session?.user);

  if (!user) {
    // Session expired mid-payment: after login the payment history shows
    // the same verified record.
    redirect("/login?redirect=/dashboard/user/payments");
  }

  if (user.role !== "user") {
    redirect(ROLE_DASHBOARD_HREF[user.role]);
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      {children}
    </div>
  );
}
