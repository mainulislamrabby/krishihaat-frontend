"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, BadgeCheck, Clock3, Package, RefreshCw, ShieldAlert, Sprout, TrendingUp, Wallet } from "lucide-react";
import { apiFetch, ApiAuthError } from "@/lib/api";
import type { OperatorStats } from "@/lib/dashboard-operator";
import { formatBdt, formatKg } from "@/lib/dashboard";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; stats: OperatorStats };

function StatCard({ label, value, note, icon: Icon, tone }: { label: string; value: string; note: string; icon: typeof Package; tone: "primary" | "gold" | "sage" | "neutral"; }) {
  const toneClass = {
    primary: "bg-primary/10 text-primary",
    gold: "bg-accent/25 text-[#7a4a1e]",
    sage: "bg-secondary/25 text-[#2f5a3a]",
    neutral: "bg-muted text-foreground/80",
  }[tone];
  return (
    <Card className="border-border/80 shadow-sm">
      <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
        <div className="space-y-1">
          <CardDescription className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</CardDescription>
          <CardTitle className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{value}</CardTitle>
        </div>
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", toneClass)}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </CardHeader>
      <CardContent><p className="text-xs leading-relaxed text-muted-foreground">{note}</p></CardContent>
    </Card>
  );
}

function StatSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i} className="border-border/80">
          <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
            <div className="space-y-2"><Skeleton className="h-3 w-24" /><Skeleton className="h-8 w-20" /></div>
            <Skeleton className="size-10 rounded-xl" />
          </CardHeader>
          <CardContent><Skeleton className="h-3 w-40" /></CardContent>
        </Card>
      ))}
    </div>
  );
}

export function OperatorOverview({ isVerified, operatorName }: { isVerified: boolean; operatorName: string }) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setState({ status: "loading" });
      try {
        const res = await apiFetch("/api/operator/stats", { method: "GET", cache: "no-store" });
        const payload = (await res.json().catch(() => null)) as { stats?: OperatorStats; message?: string } | null;
        if (!res.ok) {
          throw new Error(payload?.message || "The server couldn't load your operator stats.");
        }
        if (!cancelled) setState({ status: "ready", stats: payload?.stats as OperatorStats });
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
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">Welcome back{operatorName ? `, ${operatorName}` : ""}. Here&apos;s how your harvest batches are doing.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/operator/my-batches" className={cn(buttonVariants({ variant: "outline" }))}>My batches</Link>
          {isVerified ? (
            <Link href="/dashboard/operator/add-batch" className={cn(buttonVariants())}>Add batch</Link>
          ) : (
            <span className={cn(buttonVariants(), "pointer-events-none opacity-50")} aria-disabled="true" title="Verification required">Add batch</span>
          )}
        </div>
      </div>

      {!isVerified && (
        <Card className="border-amber-200 bg-amber-50/70 shadow-sm dark:border-amber-900/50 dark:bg-amber-950/20">
          <CardContent className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
              <ShieldAlert className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-foreground">Account verification pending</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Your account is waiting for admin verification. You can create batches after you are verified.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-amber-200 bg-background/70 px-3 py-1 text-xs font-medium text-amber-800 dark:border-amber-900/50 dark:text-amber-300">
              <Clock3 className="size-3.5" aria-hidden="true" /> Unverified
            </span>
          </CardContent>
        </Card>
      )}

      {state.status === "loading" ? (
        <StatSkeleton />
      ) : state.status === "error" ? (
        <Card className="border-destructive/20 bg-destructive/[0.03]">
          <CardContent className="flex flex-col items-start gap-4 py-8 sm:flex-row sm:items-center">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-foreground">Couldn&apos;t load operator stats</p>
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
            <StatCard label="Total Batches" value={String(state.stats.totalBatches)} note="All harvest batches you have created." icon={Package} tone="primary" />
            <StatCard label="Open Batches" value={String(state.stats.openBatches)} note="Batches currently open for pre-orders." icon={Sprout} tone="sage" />
            <StatCard label="Total Kg Sold" value={formatKg(state.stats.totalKgSold)} note="Quantity from successfully paid orders." icon={TrendingUp} tone="gold" />
            <StatCard label="Total Revenue" value={formatBdt(state.stats.totalRevenueBdt)} note="Sum of valid paid order amounts (BDT)." icon={Wallet} tone="neutral" />
          </div>

          {state.stats.totalBatches === 0 && (
            <Card className="border-dashed border-border/80">
              <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Package className="size-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-medium text-foreground">No batches yet</p>
                  <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                    {isVerified
                      ? "Publish your first harvest batch to start receiving pre-orders from buyers."
                      : "Once your account is verified, publish your first harvest batch to start receiving pre-orders."}
                  </p>
                </div>
                {isVerified ? (
                  <Link href="/dashboard/operator/add-batch" className={cn(buttonVariants(), "mt-2")}>Add your first batch</Link>
                ) : null}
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
                  Batch counts come from your batch records. Kg sold and revenue count only orders with a paid payment status (unpaid, failed, or cancelled orders are excluded).
                  {state.stats.paymentIntegrationPending ? " Online payment integration (Task 14) is not connected yet, so revenue may remain BDT 0 until real paid orders exist." : ""}
                </p>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
