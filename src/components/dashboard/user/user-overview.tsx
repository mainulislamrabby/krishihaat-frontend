"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  Package,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { apiFetch, ApiAuthError } from "@/lib/api";
import type { OrderRecord, OrdersResponse } from "@/lib/dashboard";
import {
  computeUserOrderStats,
  formatBdt,
  formatDate,
  formatKg,
  ORDER_STATUS_BADGE_CLASS,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_BADGE_CLASS,
  PAYMENT_STATUS_LABELS,
  sortOrdersNewest,
} from "@/lib/dashboard";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; orders: OrderRecord[] };

function StatCard({
  label,
  value,
  note,
  icon: Icon,
  tone = "primary",
}: {
  label: string;
  value: string;
  note: string;
  icon: typeof ShoppingBag;
  tone?: "primary" | "gold" | "sage" | "neutral";
}) {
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
          <CardDescription className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {label}
          </CardDescription>
          <CardTitle className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {value}
          </CardTitle>
        </div>
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", toneClass)}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </CardHeader>
      <CardContent>
        <p className="text-xs leading-relaxed text-muted-foreground">{note}</p>
      </CardContent>
    </Card>
  );
}

function StatCardsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i} className="border-border/80">
          <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
            <div className="space-y-2">
              <Skeleton className="h-3 w-24" />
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

function RecentOrdersSkeleton() {
  return (
    <Card className="border-border/80">
      <CardHeader>
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-4 w-64" />
      </CardHeader>
      <CardContent className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 rounded-xl border border-border/70 p-3">
            <Skeleton className="size-14 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-56" />
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function OrderThumb({ src, alt }: { src: string; alt: string }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) {
    return (
      <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-primary/8 text-primary/60 ring-1 ring-border/60">
        <Package className="size-6" aria-hidden="true" />
      </div>
    );
  }
  return (
    <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-border/60">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="56px"
        className="object-cover"
        onError={() => setBroken(true)}
        unoptimized
      />
    </div>
  );
}

function ErrorBlock({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Card className="border-destructive/20 bg-destructive/[0.03]">
      <CardContent className="flex flex-col items-start gap-4 py-8 sm:flex-row sm:items-center">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-medium text-foreground">Couldn&apos;t load your dashboard</p>
          <p className="mt-1 text-sm text-muted-foreground">{message}</p>
        </div>
        <Button type="button" variant="outline" onClick={onRetry}>
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </Button>
      </CardContent>
    </Card>
  );
}

export function UserOverview() {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setState({ status: "loading" });
      try {
        const collected: OrderRecord[] = [];
        let page = 1;
        let totalPages = 1;
        while (page <= totalPages) {
          const res = await apiFetch(`/api/orders/my-orders?limit=100&page=${page}`, {
            method: "GET",
            cache: "no-store",
          });
          const payload = (await res.json().catch(() => null)) as OrdersResponse | { message?: string } | null;
          if (!res.ok) {
            const msg =
              payload && typeof (payload as { message?: string }).message === "string"
                ? ((payload as { message?: string }).message as string)
                : "The server couldn't return your orders right now.";
            throw new Error(msg);
          }
          const chunk = Array.isArray((payload as OrdersResponse | null)?.orders)
            ? ((payload as OrdersResponse).orders as OrderRecord[])
            : [];
          collected.push(...chunk);
          const meta = (payload as OrdersResponse | null)?.meta;
          totalPages = typeof meta?.totalPages === "number" && meta.totalPages > 0 ? meta.totalPages : 1;
          page += 1;
          if (chunk.length === 0) break; // defensive
        }
        if (!cancelled) setState({ status: "ready", orders: collected });
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiAuthError) {
          setState({
            status: "error",
            message: err.message || "Your session expired. Please log in again.",
          });
          return;
        }
        setState({
          status: "error",
          message: err instanceof Error ? err.message : "Something went wrong while loading your orders.",
        });
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const stats = useMemo(
    () => (state.status === "ready" ? computeUserOrderStats(state.orders) : null),
    [state],
  );
  const recent = useMemo(
    () => (state.status === "ready" ? sortOrdersNewest(state.orders).slice(0, 5) : []),
    [state],
  );

  if (state.status === "loading") {
    return (
      <div className="space-y-6">
        <div className="space-y-1">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <StatCardsSkeleton />
        <RecentOrdersSkeleton />
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">A snapshot of your KrishiHaat pre-orders.</p>
        </div>
        <ErrorBlock message={state.message} onRetry={() => setReloadKey((k) => k + 1)} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            A snapshot of your KrishiHaat pre-orders and spending.
          </p>
        </div>
        <Link href="/dashboard/user/orders" className={cn(buttonVariants({ variant: "outline" }))}>
          View all orders
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Orders"
          value={String(stats?.totalOrders ?? 0)}
          note="All orders you have placed."
          icon={ShoppingBag}
          tone="primary"
        />
        <StatCard
          label="Active Orders"
          value={String(stats?.activeOrders ?? 0)}
          note="Orders that are confirmed or dispatched."
          icon={TrendingUp}
          tone="gold"
        />
        <StatCard
          label="Total Kg Purchased"
          value={formatKg(stats?.totalKgPurchased ?? 0)}
          note="From confirmed, dispatched, and delivered orders."
          icon={Package}
          tone="sage"
        />
        <StatCard
          label="Total Spent"
          value={formatBdt(stats?.totalSpent ?? 0)}
          note="Sum of paid order amounts (BDT)."
          icon={Wallet}
          tone="neutral"
        />
      </div>

      <Card className="border-border/80 shadow-sm">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">Recent orders</CardTitle>
            <CardDescription>
              Your latest pre-orders. Open an order list for full details and filters.
            </CardDescription>
          </div>
          <Link href="/dashboard/user/orders" className={cn(buttonVariants({ variant: "ghost" }), "self-start text-primary")}>
            All orders
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <ShoppingBag className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-foreground">No orders yet</h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                When you pre-order a harvest batch, it will appear here with its status and payment info.
              </p>
              <Link href="/batches" className={cn(buttonVariants({ variant: "default" }), "mt-5")}>
                Browse harvest batches
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recent.map((order) => (
                <div
                  key={order._id}
                  className="flex flex-col gap-3 rounded-xl border border-border/70 bg-card/60 p-3 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <OrderThumb src={order.image} alt={order.batchTitle || order.cropName || "Batch"} />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {order.batchTitle || "Harvest batch"}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {order.farmName ? `${order.farmName} · ` : ""}
                        {formatKg(order.quantityKg)} · {formatBdt(order.totalAmount)}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <CalendarDays className="size-3.5" aria-hidden="true" />
                        Harvest {formatDate(order.harvestDate)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
                    <Badge className={cn("border", ORDER_STATUS_BADGE_CLASS[order.status])}>
                      {ORDER_STATUS_LABELS[order.status]}
                    </Badge>
                    <Badge className={cn("border", PAYMENT_STATUS_BADGE_CLASS[order.paymentStatus])}>
                      {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}




