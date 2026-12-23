"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Sprout,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";
import { ROLE_DASHBOARD_HREF, toSessionUser, type SessionUser } from "@/lib/auth-user";
import { cn } from "cn";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Harvest Batches", href: "/batches" },
  { label: "AI Assistant", href: "/assistant" },
  { label: "About", href: "/about" },
] as const;

const ROLE_BADGE_LABEL: Record<SessionUser["role"], string> = {
  user: "User",
  operator: "Operator",
  admin: "Admin",
};

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function BrandLogo() {
  return (
    <Link
      href="/"
      className="flex shrink-0 items-center gap-2.5"
      aria-label="KrishiHaat home"
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Sprout className="size-5" aria-hidden="true" />
      </span>
      <span className="text-xl font-bold tracking-tight text-primary">
        KrishiHaat
      </span>
    </Link>
  );
}

function NavLinks({
  pathname,
  onNavigate,
  className,
}: {
  pathname: string;
  onNavigate?: () => void;
  className?: string;
}) {
  return (
    <ul className={className}>
      {NAV_LINKS.map((link) => {
        const active = isActivePath(pathname, link.href);
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={cn(
                "relative rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "text-primary after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-accent"
                  : "text-foreground/70 hover:text-primary",
              )}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function LoggedOutActions({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Link
        href="/login"
        className={buttonVariants({ variant: "outline", size: "lg" })}
      >
        Login
      </Link>
      <Link
        href="/register"
        className={buttonVariants({ variant: "default", size: "lg" })}
      >
        Register
      </Link>
    </div>
  );
}

/** Placeholder shown while the session is still being resolved. */
function HeaderActionsSkeleton() {
  return (
    <div aria-hidden="true" className="flex items-center gap-2">
      <span className="h-9 w-20 animate-pulse rounded-md bg-muted" />
      <span className="h-9 w-24 animate-pulse rounded-md bg-muted" />
    </div>
  );
}

function RoleBadge({ role }: { role: SessionUser["role"] }) {
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-xs font-medium",
        role === "admin" && "bg-primary text-primary-foreground",
        role === "operator" && "bg-accent text-accent-foreground",
        role === "user" && "bg-secondary text-secondary-foreground",
      )}
    >
      {ROLE_BADGE_LABEL[role]}
    </span>
  );
}

function UserAvatar({ user }: { user: SessionUser }) {
  if (user.image) {
    return (
      <Image
        src={user.image}
        alt=""
        width={32}
        height={32}
        unoptimized
        className="size-8 shrink-0 rounded-full object-cover"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground"
    >
      {user.name.charAt(0).toUpperCase() || user.email.charAt(0).toUpperCase()}
    </span>
  );
}

/**
 * Signed-in navbar UI: avatar + name + role badge open a profile dropdown
 * with the dashboard link and logout.
 */
function UserMenu({
  user,
  onDashboard,
  onLogout,
  compact = false,
}: {
  user: SessionUser;
  onDashboard: () => void;
  onLogout: () => void;
  compact?: boolean;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Account menu for ${user.name || user.email}`}
        className={cn(
          "flex items-center gap-2 rounded-lg px-1.5 py-1.5 outline-none transition-colors hover:bg-muted/70",
          "focus-visible:ring-2 focus-visible:ring-ring/60",
        )}
      >
        <UserAvatar user={user} />
        {!compact && (
          <span className="hidden flex-col items-start gap-0.5 sm:flex">
            <span className="max-w-28 truncate text-sm font-medium text-foreground">
              {user.name}
            </span>
            <RoleBadge role={user.role} />
          </span>
        )}
        <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="font-normal">
            <span className="block truncate text-sm font-medium text-foreground">
              {user.name}
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {user.email}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <div className="flex items-center gap-2 px-1.5 pb-1.5">
          <RoleBadge role={user.role} />
          {user.isVerified ? (
            <span className="text-xs text-muted-foreground">Verified</span>
          ) : user.role === "operator" ? (
            <span className="text-xs text-muted-foreground">Unverified</span>
          ) : null}
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => {
            onDashboard();
          }}
        >
          <LayoutDashboard aria-hidden="true" />
          Dashboard
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={onLogout}>
          <LogOut aria-hidden="true" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  // The role dashboards render their own shell (sidebar + top bar).
  const hideOnDashboard = pathname.startsWith("/dashboard/");
  const [menuOpen, setMenuOpen] = useState(false);

  // Real session state from Better Auth â€” persists across reloads via the
  // auth cookie and updates automatically after sign-in / sign-up / sign-out.
  const { data, isPending } = authClient.useSession();
  // `undefined` = still resolving, `null` = signed out, object = signed in.
  const user = isPending ? undefined : (toSessionUser(data?.user) ?? null);

  async function handleLogout() {
    setMenuOpen(false);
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
    }
  }

  // Close the mobile menu on Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  // Close the mobile menu whenever the route changes.
  // (Adjusting state during render is the React-recommended alternative to a
  // setState call inside an effect â€” see react.dev/you-might-not-need-an-effect.)
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMenuOpen(false);
  }

  if (hideOnDashboard) return null;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav aria-label="Primary" className="hidden lg:block">
          <NavLinks pathname={pathname} className="flex items-center gap-1" />
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user === undefined ? (
            <HeaderActionsSkeleton />
          ) : user ? (
            <UserMenu
              user={user}
              onDashboard={() => router.push(ROLE_DASHBOARD_HREF[user.role])}
              onLogout={handleLogout}
            />
          ) : (
            <LoggedOutActions />
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={cn("border-t border-border bg-background lg:hidden", menuOpen ? "block" : "hidden")}
      >
        <nav
          aria-label="Mobile"
          className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6"
        >
          <NavLinks
            pathname={pathname}
            onNavigate={() => setMenuOpen(false)}
            className="flex flex-col gap-1"
          />
          <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
            {user === undefined ? (
              <HeaderActionsSkeleton />
            ) : user ? (
              <UserMenu
                user={user}
                onDashboard={() => router.push(ROLE_DASHBOARD_HREF[user.role])}
                onLogout={handleLogout}
                compact
              />
            ) : (
              <LoggedOutActions />
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}


