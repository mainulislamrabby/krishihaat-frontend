import Link from "next/link";
import { Sprout } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import type { AppRole } from "@/lib/auth-user";

const ROLE_COPY: Record<
  AppRole,
  { title: string; badge: string; description: string }
> = {
  user: {
    title: "Your dashboard",
    badge: "Buyer",
    description:
      "Your pre-orders, reserved batches and account details will live here once dashboard features arrive in a later task.",
  },
  operator: {
    title: "Operator workspace",
    badge: "Operator",
    description:
      "Publishing and managing harvest batches will live here once dashboard features arrive in a later task. Your account is active — batch creation unlocks after verification.",
  },
  admin: {
    title: "Admin console",
    badge: "Admin",
    description:
      "Platform administration tools will live here once dashboard features arrive in a later task.",
  },
};

/**
 * Honest placeholder for the role landing routes (`/dashboard`,
 * `/operator`, `/admin`). It exists purely so post-sign-in redirects land on
 * the correct role route instead of a 404 — no dashboard features are
 * implemented in this task.
 */
export function RoleDashboardPlaceholder({ role }: { role: AppRole }) {
  const copy = ROLE_COPY[role];
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 py-16 text-center sm:px-6 sm:py-24">
      <span className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <Sprout className="size-6" aria-hidden="true" />
      </span>
      <span className="mt-5 rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent-foreground">
        {copy.badge}
      </span>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        {copy.title}
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        {copy.description}
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className={buttonVariants({ size: "lg" })}>
          Back to home
        </Link>
        <Link
          href="/batches"
          className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
        >
          Browse harvest batches
        </Link>
      </div>
    </div>
  );
}
