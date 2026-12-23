"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  Filter,
  Package,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import { apiFetch, ApiAuthError } from "@/lib/api";
import type { OrderRecord, OrdersResponse, OrderStatus } from "@/lib/dashboard";
import {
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
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; orders: OrderRecord[] };

type StatusFilter = "all" | "confirmed" | "dispatched" | "delivered" | "cancelled" | "failed";

const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
];

function matchesFilter(status: OrderStatus, filter: StatusFilter): boolean {
  return filter === "all" ? true : status === filter;
}

function OrderThumb({ src, alt }: { src: string; alt: string }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) {
    return (
      <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary/8 text-primary/60 ring-1 ring-border/60">
        <Package className="size-5" aria-hidden="true" />
      </div>
    );
  }
  return (
    <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-border/60">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="48px"
        className="object-cover"
        onError={() => setBroken(true)}
        unoptimized
      />
    </div>
  );
}

function LoadingBlock() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-24 rounded-full" />
        ))}
      </div>
      <div className="hidden rounded-xl border border-border md:block">
        <div className="space-y-0 p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 border-b border-border/60 py-4 last:border-0">
              <Skeleton className="size-12 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-3 md:hidden">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="border-border/80">
            <CardContent className="space-y-3 p-4">
              <div className="flex gap-3">
                <Skeleton className="size-14 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-28" />
                </div>
              </div>
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </CardContent>
          </Card>
        ))}
      </div>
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
          <p className="font-medium text-foreground">Couldn&apos;t load your orders</p>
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

export function UserOrders() {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  const [filter, setFilter] = useState<StatusFilter>("all");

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
          if (chunk.length === 0) break;
        }
        if (!cancelled) setState({ status: "ready", orders: sortOrdersNewest(collected) });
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

  const visible = useMemo(() => {
    if (state.status !== "ready") return [];
    return state.orders.filter((o) => matchesFilter(o.status, filter));
  }, [state, filter]);

  const counts = useMemo(() => {
    const base: Record<StatusFilter, number> = {
      all: 0,
      confirmed: 0,
      dispatched: 0,
      delivered: 0,
      cancelled: 0,
      failed: 0,
    };
    if (state.status !== "ready") return base;
    base.all = state.orders.length;
    for (const o of state.orders) {
      if (o.status in base) base[o.status as StatusFilter] += 1;
    }
    return base;
  }, [state]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">My Orders</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track your harvest pre-orders, delivery status, and payment state.
        </p>
      </div>

      {state.status === "loading" ? (
        <LoadingBlock />
      ) : state.status === "error" ? (
        <ErrorBlock message={state.message} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : (
        <>
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Filter className="size-4 text-muted-foreground" aria-hidden="true" />
              Filter by status
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Order status filter">
              {FILTERS.map((f) => {
                const active = filter === f.value;
                return (
                  <button
                    key={f.value}
                    type="button"
                    onClick={() => setFilter(f.value)}
                    aria-pressed={active}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                      active
                        ? "border-primary bg-primary text-primary-foreground shadow-sm"
                        : "border-border bg-card text-foreground/75 hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {f.label}
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] leading-none",
                        active ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted text-muted-foreground",
                      )}
                    >
                      {counts[f.value]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {state.orders.length === 0 ? (
            <Card className="border-border/80">
              <CardContent className="flex flex-col items-center justify-center px-6 py-14 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <ShoppingBag className="size-6" aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-base font-semibold text-foreground">No orders yet</h2>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  You haven&apos;t placed any pre-orders. Browse harvest batches to reserve fresh produce directly from farms.
                </p>
                <Link href="/batches" className={cn(buttonVariants({ variant: "default" }), "mt-5")}>
                  Browse harvest batches</Link>
              </CardContent>
            </Card>
          ) : visible.length === 0 ? (
            <Card className="border-border/80">
              <CardContent className="flex flex-col items-center justify-center px-6 py-12 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <Filter className="size-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-base font-semibold text-foreground">No orders match this filter</h2>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  There are no <span className="font-medium text-foreground">{FILTERS.find((f) => f.value === filter)?.label.toLowerCase()}</span> orders right now. Try another status.
                </p>
                <Button type="button" variant="outline" className="mt-5" onClick={() => setFilter("all")}>
                  Show all orders
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-hidden rounded-xl border border-border bg-card md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40 hover:bg-muted/40">
                      <TableHead className="w-[320px]">Batch</TableHead>
                      <TableHead>Farm</TableHead>
                      <TableHead className="text-right">Quantity</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead>Harvest date</TableHead>
                      <TableHead>Order status</TableHead>
                      <TableHead>Payment</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visible.map((order) => (
                      <TableRow key={order._id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <OrderThumb src={order.image} alt={order.batchTitle || order.cropName || "Batch"} />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-foreground">
                                {order.batchTitle || "Harvest batch"}
                              </p>
                              <p className="truncate text-xs text-muted-foreground">{order.cropName || "—"}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-[180px] truncate text-muted-foreground">
                          {order.farmName || "—"}
                        </TableCell>
                        <TableCell className="text-right font-medium tabular-nums">{formatKg(order.quantityKg)}</TableCell>
                        <TableCell className="text-right font-medium tabular-nums">{formatBdt(order.totalAmount)}</TableCell>
                        <TableCell className="text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
                            {formatDate(order.harvestDate)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge className={cn("border whitespace-nowrap", ORDER_STATUS_BADGE_CLASS[order.status])}>
                            {ORDER_STATUS_LABELS[order.status]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={cn("border whitespace-nowrap", PAYMENT_STATUS_BADGE_CLASS[order.paymentStatus])}>
                            {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile cards */}
              <div className="grid gap-3 md:hidden">
                {visible.map((order) => (
                  <Card key={order._id} className="border-border/80 py-0 shadow-sm">
                    <CardContent className="space-y-4 p-4">
                      <div className="flex items-start gap-3">
                        <OrderThumb src={order.image} alt={order.batchTitle || order.cropName || "Batch"} />
                        <div className="min-w-0 flex-1">
                          <p className="font-medium leading-snug text-foreground">{order.batchTitle || "Harvest batch"}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{order.farmName || "Farm"}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Quantity</p>
                          <p className="mt-0.5 font-medium text-foreground">{formatKg(order.quantityKg)}</p>
                        </div>
                        <div>
                          <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Total</p>
                          <p className="mt-0.5 font-medium text-foreground">{formatBdt(order.totalAmount)}</p>
                        </div>
                        <div className="col-span-2">
                          <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Harvest date</p>
                          <p className="mt-0.5 inline-flex items-center gap-1.5 text-foreground">
                            <CalendarDays className="size-3.5 text-muted-foreground" aria-hidden="true" />
                            {formatDate(order.harvestDate)}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 border-t border-border/70 pt-3">
                        <Badge className={cn("border", ORDER_STATUS_BADGE_CLASS[order.status])}>
                          {ORDER_STATUS_LABELS[order.status]}
                        </Badge>
                        <Badge className={cn("border", PAYMENT_STATUS_BADGE_CLASS[order.paymentStatus])}>
                          {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <p className="text-xs text-muted-foreground">
                Showing {visible.length} of {state.orders.length} order{state.orders.length === 1 ? "" : "s"}.
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}






