"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  ShoppingBag,
  Sprout,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { ROLE_DASHBOARD_HREF, toSessionUser, type AppRole, type SessionUser } from "@/lib/auth-user";
import { cn } from "cn";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

export type DashboardNavItem = {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  /** When true, the link is shown but marked as not-yet-implemented. */
  placeholder?: boolean;
  /** When true, the item is visible but cannot be navigated to. */
  disabled?: boolean;
};

export const USER_NAV_ITEMS: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard },
  { label: "My Orders", href: "/dashboard/user/orders", icon: ShoppingBag },
  { label: "Payment History", href: "/dashboard/user/payments", icon: CreditCard },
  { label: "Profile", href: "/dashboard/profile", icon: UserRound, placeholder: true },
];

export const OPERATOR_NAV_ITEMS: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/operator", icon: LayoutDashboard },
  { label: "Add Batch", href: "/dashboard/operator/add-batch", icon: PlusCircle },
  { label: "My Batches", href: "/dashboard/operator/my-batches", icon: Package },
  { label: "Profile", href: "/dashboard/profile", icon: UserRound, placeholder: true },
];

export const ADMIN_NAV_ITEMS: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
  { label: "Crops", href: "/dashboard/admin/crops", icon: Sprout },
  { label: "Users", href: "/dashboard/admin/users", icon: Users },
  { label: "Batches", href: "/dashboard/admin/batches", icon: Package },
  { label: "Transactions", href: "/dashboard/admin/transactions", icon: CreditCard },
  { label: "Profile", href: "/dashboard/profile", icon: UserRound, placeholder: true },
];

const ROLE_LABEL: Record<AppRole, string> = {
  user: "Buyer",
  operator: "Operator",
  admin: "Admin",
};

const AREA_LABEL: Record<AppRole, string> = {
  user: "Buyer dashboard",
  operator: "Operator dashboard",
  admin: "Admin dashboard",
};

function isActive(pathname: string, href: string, exact = false): boolean {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function initials(user: SessionUser): string {
  const source = user.name.trim() || user.email.trim();
  return source.charAt(0).toUpperCase() || "U";
}

/**
 * Client-side role gate for dashboard routes.
 * - unauthenticated -> /login?redirect=<current path>
 * - wrong role -> their own dashboard/landing (no access to this area)
 * Preserves reload persistence because Better Auth session is cookie-backed.
 */
export function DashboardRoleGate({
  allowedRole,
  children,
}: {
  allowedRole: AppRole;
  children: (user: SessionUser) => ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data, isPending } = authClient.useSession();
  const user = isPending ? undefined : (toSessionUser(data?.user) ?? null);

  useEffect(() => {
    if (user === undefined) return; // still resolving
    if (user === null) {
      const redirect = encodeURIComponent(pathname || "/dashboard/user");
      router.replace(`/login?redirect=${redirect}`);
      return;
    }
    if (user.role !== allowedRole) {
      // Authenticated but not allowed here — send to their own area.
      router.replace(ROLE_DASHBOARD_HREF[user.role]);
    }
  }, [user, allowedRole, pathname, router]);

  if (user === undefined) {
    return <DashboardLoadingShell />;
  }
  if (user === null || user.role !== allowedRole) {
    // Redirect in-flight; render a neutral loading state (no protected content).
    return <DashboardLoadingShell message="Checking your access…" />;
  }

  return <>{children(user)}</>;
}

function DashboardLoadingShell({ message = "Loading your dashboard…" }: { message?: string }) {
  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-7xl items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Sprout className="size-6 animate-pulse" aria-hidden="true" />
        </div>
        <p className="text-sm font-medium text-foreground">{message}</p>
        <p className="text-xs text-muted-foreground">Please wait a moment.</p>
        <div className="space-y-2 pt-2">
          <Skeleton className="mx-auto h-3 w-3/4" />
          <Skeleton className="mx-auto h-3 w-1/2" />
        </div>
      </div>
    </div>
  );
}

export function DashboardShell({
  user,
  navItems,
  title,
  subtitle,
  children,
}: {
  user: SessionUser;
  navItems: DashboardNavItem[];
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Close mobile drawer on route change.
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMobileOpen(false);
  }

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error("We couldn't log you out right now. Please try again.");
        return;
      }
      toast.success("You have been logged out.");
      router.push("/");
    } catch {
      toast.error("We couldn't log you out right now. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  const nav = (
    <nav aria-label="Dashboard navigation" className="flex flex-1 flex-col gap-1 p-3">
      {navItems.map((item) => {
        const exact = item.href === "/dashboard/user" || item.href === "/dashboard/operator" || item.href === "/dashboard/admin";
        const disabled =
          item.disabled ||
          (user.role === "operator" && !user.isVerified && item.href === "/dashboard/operator/add-batch");
        const active = !item.placeholder && !disabled && isActive(pathname, item.href, exact);
        const Icon = item.icon;
        const content = (
          <>
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span className={cn("truncate", collapsed && "lg:sr-only")}>{item.label}</span>
            {item.placeholder && !collapsed && (
              <span className="ml-auto rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                Soon
              </span>
            )}
          </>
        );
        const className = cn(
          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors outline-none",
          "focus-visible:ring-2 focus-visible:ring-ring/60",
          active
            ? "bg-primary text-primary-foreground shadow-sm"
            : "text-foreground/75 hover:bg-muted hover:text-foreground",
          item.placeholder && "opacity-80",
          disabled && "cursor-not-allowed opacity-50 hover:bg-transparent",
        );

        if (disabled) {
          return (
            <span
              key={item.href}
              aria-disabled="true"
              className={className}
              title="Verification required before creating batches"
            >
              {content}
            </span>
          );
        }

        if (item.placeholder) {
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={className}
              title="Profile (coming soon)"
            >
              {content}
            </Link>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={() => setMobileOpen(false)}
            className={className}
            title={collapsed ? item.label : undefined}
          >
            {content}
          </Link>
        );
      })}
    </nav>
  );

  const sidebarInner = (
    <div className="flex h-full flex-col">
      <div className={cn("flex items-center gap-3 border-b border-border px-4 py-4", collapsed && "lg:justify-center lg:px-2")}>
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
          aria-label="KrishiHaat home"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sprout className="size-5" aria-hidden="true" />
          </span>
          <span className={cn("text-lg font-bold tracking-tight text-primary", collapsed && "lg:sr-only")}>
            KrishiHaat
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="ml-auto inline-flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
          aria-label="Close menu"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div className={cn("px-4 py-3", collapsed && "lg:px-2")}>
        <p className={cn("text-[11px] font-semibold uppercase tracking-wider text-muted-foreground", collapsed && "lg:sr-only")}>
          {AREA_LABEL[user.role]}
        </p>
      </div>

      {nav}

      <div className="mt-auto border-t border-border p-3">
        <Link
          href="/"
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground/75 transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60 outline-none",
            collapsed && "lg:justify-center lg:px-2",
          )}
          title={collapsed ? "Back to home" : undefined}
        >
          <Sprout className="size-4 shrink-0" aria-hidden="true" />
          <span className={cn(collapsed && "lg:sr-only")}>Back to homepage</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className={cn(
            "mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground/75 transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring/60 outline-none disabled:opacity-60",
            collapsed && "lg:justify-center lg:px-2",
          )}
          title={collapsed ? "Log out" : undefined}
        >
          <LogOut className="size-4 shrink-0" aria-hidden="true" />
          <span className={cn(collapsed && "lg:sr-only")}>{loggingOut ? "Logging out…" : "Log out"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/30 lg:hidden" aria-hidden="true" onClick={() => setMobileOpen(false)} />
      )}

      <div className="mx-auto flex w-full max-w-[1600px]">
        {/* Desktop sidebar */}
        <aside
          className={cn(
            "sticky top-16 hidden h-[calc(100vh-4rem)] shrink-0 border-r border-border bg-card/60 lg:block",
            collapsed ? "w-[72px]" : "w-64",
          )}
        >
          {sidebarInner}
        </aside>

        {/* Mobile sidebar drawer */}
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 w-72 border-r border-border bg-card shadow-xl transition-transform duration-200 lg:hidden",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          )}
          aria-hidden={!mobileOpen}
        >
          {sidebarInner}
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top bar */}
          <header className="sticky top-16 z-30 flex items-center gap-3 border-b border-border bg-background/95 px-4 py-3 backdrop-blur supports-backdrop-filter:bg-background/80 sm:px-6">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex size-9 items-center justify-center rounded-md border border-border text-foreground/80 hover:bg-muted lg:hidden"
              aria-label="Open dashboard menu"
              aria-expanded={mobileOpen}
              aria-controls="dashboard-mobile-nav"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              className="hidden size-9 items-center justify-center rounded-md border border-border text-foreground/80 hover:bg-muted lg:inline-flex"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-pressed={collapsed}
            >
              {collapsed ? <PanelLeftOpen className="size-4" aria-hidden="true" /> : <PanelLeftClose className="size-4" aria-hidden="true" />}
            </button>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground sm:text-base">{title}</p>
              {subtitle ? <p className="truncate text-xs text-muted-foreground">{subtitle}</p> : null}
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="max-w-[180px] truncate text-sm font-medium text-foreground">{user.name || "KrishiHaat user"}</p>
                <p className="text-xs text-muted-foreground">{ROLE_LABEL[user.role]}</p>
              </div>
              <Avatar className="size-9 border border-border">
                {user.image ? <AvatarImage src={user.image} alt={user.name || "User avatar"} /> : null}
                <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                  {initials(user)}
                </AvatarFallback>
              </Avatar>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
      {/* mobile nav id anchor for aria-controls */}
      <span id="dashboard-mobile-nav" className="sr-only" />
    </div>
  );
}



