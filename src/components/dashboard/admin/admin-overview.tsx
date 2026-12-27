"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BadgeCheck,
  Boxes,
  CreditCard,
  Package,
  RefreshCw,
  ShieldAlert,
  ShoppingBag,
  Sprout,
  Users,
  Wallet,
} from "lucide-react";
import { apiFetch, ApiAuthError } from "@/lib/api";
import { formatBdt } from "@/lib/dashboard";
import type { AdminStats, AdminStatsResponse } from "@/lib/dashboard-admin";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AdminAnalyticsChart,
  AdminAnalyticsChartSkeleton,
} from "@/components/dashboard/admin/admin-analytics-chart";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: AdminStatsResponse };

type Tone = "primary" | "gold" | "sage" | "neutral" | "amber";

function StatCard({
  label,
  value,
  note,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  note: string;
  icon: typeof Package;
  tone: Tone;
}) {
  const toneClass: Record<Tone, string> = {
    primary: "bg-primary/10 text-primary",
    gold: "bg-accent/25 text-[#7a4a1e]",
    sage: "bg-secondary/25 text-[#2f5a3a]",
    neutral: "bg-muted text-foreground/80",
    amber: "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300",
  };
  return (
    <Card className="border-border/80 shadow-sm">
      <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
        <div className="space-y-1">
          <CardDescription className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {label}
          </CardDescription>
          <CardTitle className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {value}
          </CardTitle>
        </div>
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", toneClass[tone])}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </CardHeader>
      <CardContent>
        <p className="text-xs leading-relaxed text-muted-foreground">{note}</p>
      </CardContent>
    </Card>
  );
}

function StatsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <Card key={i} className="border-border/80">
          <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
            <div className="space-y-2">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-8 w-20" />
            </div>
            <Skeleton className="size-10 rounded-xl" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-3 w-40" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function statCards(stats: AdminStats) {
  return [
    { label: "Total Users", value: String(stats.totalUsers), note: "All registered accounts.", icon: Users, tone: "primary" as Tone },
    { label: "Total Operators", value: String(stats.totalOperators), note: "Accounts registered as operators.", icon: Sprout, tone: "sage" as Tone },
    { label: "Pending Operator Verifications", value: String(stats.pendingOperatorVerifications), note: "Operators awaiting admin verification.", icon: ShieldAlert, tone: "amber" as Tone },
    { label: "Total Crops", value: String(stats.totalCrops), note: "Crop master records, active and inactive.", icon: Boxes, tone: "neutral" as Tone },
    { label: "Total Batches", value: String(stats.totalBatches), note: "Harvest batches across all statuses.", icon: Package, tone: "primary" as Tone },
    { label: "Open Batches", value: String(stats.openBatches), note: "Batches open for buyer pre-orders.", icon: Sprout, tone: "sage" as Tone },
    { label: "Total Orders", value: String(stats.totalOrders), note: "Pre-orders placed across all batches.", icon: ShoppingBag, tone: "neutral" as Tone },
    { label: "Valid Payment Revenue (BDT)", value: formatBdt(stats.validPaymentRevenueBdt), note: "Sum of VALID payment records only.", icon: Wallet, tone: "gold" as Tone },
  ];
}

export function AdminOverview({ adminName }: { adminName: string }) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setState({ status: "loading" });
      try {
        const res = await apiFetch("/api/admin/stats", { method: "GET", cache: "no-store" });
        const payload = (await res.json().catch(() => null)) as AdminStatsResponse & { message?: string } | null;
        if (!res.ok || !payload?.stats) {
          throw new Error(payload?.message || "The server couldn't load admin statistics.");
        }
        if (!cancelled) setState({ status: "ready", data: payload });
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiAuthError) {
          setState({ status: "error", message: err.message || "Your session expired. Please log in again." });
          return;
        }
        setState({ status: "error", message: err instanceof Error ? err.message : "Something went wrong while loading stats." });
      }
    }
    load();
    return () => { cancelled = true; };
  }, [reloadKey]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Admin Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Welcome back{adminName ? `, ${adminName}` : ""}. Platform statistics are read directly from the database.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => setReloadKey((k) => k + 1)} disabled={state.status === "loading"}>
            <RefreshCw className={cn("size-4", state.status === "loading" && "animate-spin")} aria-hidden="true" /> Refresh
          </Button>
          <Link href="/dashboard/admin/users" className={cn(buttonVariants())}>Review operators</Link>
        </div>
      </div>

      {state.status === "loading" ? (
        <div className="space-y-6">
          <StatsSkeleton />
          <AdminAnalyticsChartSkeleton />
        </div>
      ) : state.status === "error" ? (
        <Card className="border-destructive/20 bg-destructive/[0.03]">
          <CardContent className="flex flex-col items-start gap-4 py-8 sm:flex-row sm:items-center">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-foreground">Couldn&apos;t load admin stats</p>
              <p className="mt-1 text-sm text-muted-foreground">{state.message}</p>
            </div>
            <Button type="button" variant="outline" onClick={() => setReloadKey((k) => k + 1)}>
              <RefreshCw className="size-4" aria-hidden="true" /> Try again
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards(state.data.stats).map((card) => (
              <StatCard key={card.label} {...card} />
            ))}
          </div>

          <AdminAnalyticsChart monthly={state.data.monthly ?? []} />

          {state.data.stats.totalUsers === 0 &&
            state.data.stats.totalCrops === 0 &&
            state.data.stats.totalBatches === 0 &&
            state.data.stats.totalOrders === 0 && (
              <Card className="border-dashed border-border/80">
                <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
                  <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Package className="size-6" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-medium text-foreground">No platform data yet</p>
                    <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                      Registered accounts, crops, batches, and orders will appear here as the marketplace grows.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

          {state.data.paymentIntegrationPending && (
            <Card className="border-amber-200 bg-amber-50/70 dark:border-amber-900/50 dark:bg-amber-950/20">
              <CardContent className="flex flex-col gap-3 py-5 sm:flex-row sm:items-start">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                  <CreditCard className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-foreground">Payment integration pending</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    Valid revenue is calculated only from real <span className="font-medium">VALID</span> payment records (failed and cancelled payments are excluded). Online payment integration is not connected yet, so revenue is honestly reported as BDT 0. No payment records or revenue are fabricated.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="border-border/80 shadow-sm">
            <CardContent className="flex flex-col gap-3 py-5 sm:flex-row sm:items-start">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <BadgeCheck className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground">How these numbers are calculated</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Counts are aggregated from the existing users, crops, batches, and orders collections. Valid Payment Revenue (BDT) comes exclusively from VALID payment records, never from orders that are merely marked paid.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href="/dashboard/admin/crops" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>Manage crops</Link>
                  <Link href="/dashboard/admin/users" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>Manage users</Link>
                  <Link href="/dashboard/admin/batches" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>All batches</Link>
                  <Link href="/dashboard/admin/transactions" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>Transactions</Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
