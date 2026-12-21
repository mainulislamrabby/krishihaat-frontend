"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, Menu, Sprout, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Harvest Batches", href: "/batches" },
  { label: "AI Assistant", href: "/assistant" },
  { label: "About", href: "/about" },
] as const;

/**
 * Placeholder shape for the future authenticated user.
 * Better Auth is intentionally NOT wired yet — no fake user data is rendered;
 * `user` defaults to null so the header always shows the logged-out state.
 */
type UserRole = "user" | "operator" | "admin";

type HeaderUser = {
  name: string;
  image?: string | null;
  role: UserRole;
};

type SiteHeaderProps = {
  user?: HeaderUser | null;
  onLogout?: () => void;
};

const ROLE_BADGE_LABEL: Record<UserRole, string> = {
  user: "User",
  operator: "Operator",
  admin: "Admin",
};

const DASHBOARD_HREF: Record<UserRole, string> = {
  user: "/dashboard",
  operator: "/operator",
  admin: "/admin",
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

function RoleBadge({ role }: { role: UserRole }) {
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

/**
 * Future logged-in UI. Rendered only when a real `user` is provided later on;
 * receives no fake data in this task.
 */
function UserMenu({
  user,
  onLogout,
  compact = false,
}: {
  user: HeaderUser;
  onLogout?: () => void;
  compact?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      {user.image ? (
        <Image
          src={user.image}
          alt=""
          width={32}
          height={32}
          unoptimized
          className="size-8 shrink-0 rounded-full object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground"
        >
          {user.name.charAt(0).toUpperCase()}
        </span>
      )}
      {!compact && (
        <span className="hidden flex-col items-start gap-0.5 sm:flex">
          <span className="max-w-28 truncate text-sm font-medium text-foreground">
            {user.name}
          </span>
          <RoleBadge role={user.role} />
        </span>
      )}
      <Link
        href={DASHBOARD_HREF[user.role]}
        className={buttonVariants({ variant: "outline", size: "sm" })}
      >
        Dashboard
      </Link>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Log out"
        onClick={onLogout}
      >
        <LogOut aria-hidden="true" />
      </Button>
    </div>
  );
}

export default function SiteHeader({ user = null, onLogout }: SiteHeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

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
  // setState call inside an effect — see react.dev/you-might-not-need-an-effect.)
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav aria-label="Primary" className="hidden lg:block">
          <NavLinks pathname={pathname} className="flex items-center gap-1" />
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <UserMenu user={user} onLogout={onLogout} />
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
          <div className="border-t border-border pt-4">
            {user ? (
              <UserMenu user={user} onLogout={onLogout} compact />
            ) : (
              <LoggedOutActions />
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
