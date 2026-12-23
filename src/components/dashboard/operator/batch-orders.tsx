"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, ArrowUpRight, Info, Package, RefreshCw, ShieldAlert } from "lucide-react";
import { apiFetch, ApiAuthError } from "@/lib/api";
import { formatBdt, formatDate, formatKg, ORDER_STATUS_BADGE_CLASS, ORDER_STATUS_LABELS, PAYMENT_STATUS_BADGE_CLASS, PAYMENT_STATUS_LABELS, type OrderRecord, type OrdersResponse } from "@/lib/dashboard";
import { BATCH_STATUS_BADGE_CLASS, BATCH_STATUS_LABELS, type BatchRecord, type BatchResponse } from "@/lib/dashboard-operator";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "not_found" }
  | { status: "ready"; batch: BatchRecord; orders: OrderRecord[] };

export function BatchOrders({ batchId }: { batchId: string }) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setState({ status: "loading" });
      try {
        // Backend scopes both endpoints to the verified JWT operator (404 if not owned).
        const [batchRes, ordersRes] = await Promise.all([
          apiFetch(`/api/batches/operator/my-batches/${batchId}`, { method: "GET", cache: "no-store" }),
          apiFetch("/api/orders/operator/my-orders?limit=100&page=1", { method: "GET", cache: "no-store" }),
        ]);
        if (batchRes.status === 404 || (batchRes.status === 400 && (await batchRes.clone().json().catch(() => null))?.error === "INVALID_ID")) {
          if (!cancelled) setState({ status: "not_found" });
          return;
        }
        const batchPayload = (await batchRes.json().catch(() => null)) as BatchResponse & { message?: string } | null;
        if (!batchRes.ok) throw new Error(batchPayload?.message || "Couldn't load this batch.");
        const batch = batchPayload?.batch;
        if (!batch) { if (!cancelled) setState({ status: "not_found" }); return; }

        const collected: OrderRecord[] = [];
        let page = 1;
        let totalPages = 1;
        while (page <= totalPages) {
          const res = page === 1 ? ordersRes : await apiFetch(`/api/orders/operator/my-orders?limit=100&page=${page}`, { method: "GET", cache: "no-store" });
          const payload = (await res.json().catch(() => null)) as OrdersResponse & { message?: string } | null;
          if (!res.ok) throw new Error(payload?.message || "Couldn't load batch orders.");
          const chunk = Array.isArray(payload?.orders) ? payload!.orders : [];
          collected.push(...chunk);
          const meta = payload?.meta;
          totalPages = typeof meta?.totalPages === "number" && meta.totalPages > 0 ? meta.totalPages : 1;
          page += 1;
          if (chunk.length === 0) break;
        }
        const batchOrders = collected.filter((o) => String(o.batchId) === String(batch._id));
        if (!cancelled) setState({ status: "ready", batch, orders: batchOrders });
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiAuthError) { setState({ status: "error", message: err.message || "Your session expired. Please log in again." }); return; }
        setState({ status: "error", message: err instanceof Error ? err.message : "Couldn't load batch orders." });
      }
    }
    load();
    return () => { cancelled = true; };
  }, [batchId, reloadKey]);

  const summary = state.status === "ready" ? (() => {
    const orders = state.orders;
    const totalOrders = orders.length;
    // Paid orders only: unpaid/failed/pending orders are not sold yet.
    const totalKgSold = orders.reduce(
      (sum, o) => sum + (o.paymentStatus === "paid" && o.status !== "cancelled" && o.status !== "failed" ? (Number(o.quantityKg) || 0) : 0),
      0,
    );
    const kgLeft = Math.max(0, Number(state.batch.availableKg) || 0);
    // Revenue: only actual paid order amounts (no unpaid/failed/pending).
    const revenue = orders.reduce((sum, o) => sum + (o.paymentStatus === "paid" && o.status !== "cancelled" && o.status !== "failed" ? (Number(o.totalAmount) || 0) : 0), 0);
    return { totalOrders, totalKgSold, kgLeft, revenue };
  })() : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/dashboard/operator/my-batches" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="size-4" aria-hidden="true" /> Back to My Batches
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground">Batch Orders</h1>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => setReloadKey((k) => k + 1)} disabled={state.status === "loading"}>
          <RefreshCw className={cn("size-4", state.status === "loading" && "animate-spin")} aria-hidden="true" /> Refresh
        </Button>
      </div>

      {state.status === "loading" ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({length:4}).map((_,i)=><Skeleton key={i} className="h-28 rounded-xl" />)}</div>
          <Card className="border-border/80"><CardContent className="space-y-3 py-6">{Array.from({length:4}).map((_,i)=><Skeleton key={i} className="h-10 w-full" />)}</CardContent></Card>
        </div>
      ) : state.status === "not_found" ? (
        <Card className="border-dashed border-border/80">
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground"><ShieldAlert className="size-6" aria-hidden="true" /></span>
            <div><p className="font-medium text-foreground">Batch not found</p><p className="mt-1 max-w-md text-sm text-muted-foreground">This batch doesn&apos;t exist or does not belong to your operator account.</p></div>
            <Link href="/dashboard/operator/my-batches" className={cn(buttonVariants(), "mt-2")}>Back to My Batches</Link>
          </CardContent>
        </Card>
      ) : state.status === "error" ? (
        <Card className="border-destructive/20 bg-destructive/[0.03]">
          <CardContent className="flex flex-col items-start gap-4 py-8 sm:flex-row sm:items-center">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive"><AlertCircle className="size-5" aria-hidden="true" /></span>
            <div className="min-w-0 flex-1"><p className="font-medium text-foreground">Couldn&apos;t load this batch</p><p className="mt-1 text-sm text-muted-foreground">{state.message}</p></div>
            <Button type="button" variant="outline" onClick={() => setReloadKey((k)=>k+1)}><RefreshCw className="size-4" aria-hidden="true" /> Try again</Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="border-border/80 shadow-sm">
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <CardTitle className="text-lg">{state.batch.title}</CardTitle>
                <CardDescription className="mt-1">{state.batch.cropName} ? {state.batch.district} ? Harvest {formatDate(state.batch.harvestDate)}</CardDescription>
              </div>
              <Badge variant="outline" className={cn("self-start font-medium", BATCH_STATUS_BADGE_CLASS[state.batch.status])}>{BATCH_STATUS_LABELS[state.batch.status]}</Badge>
            </CardHeader>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Total Orders", value: String(summary?.totalOrders ?? 0), note: "Orders for this batch" },
              { label: "Total Kg Sold", value: formatKg(summary?.totalKgSold ?? 0), note: "Quantity from paid orders" },
              { label: "Kg Left", value: formatKg(summary?.kgLeft ?? 0), note: "Available inventory" },
              { label: "Revenue (BDT)", value: formatBdt(summary?.revenue ?? 0), note: "Paid orders only" },
            ].map((s) => (
              <Card key={s.label} className="border-border/80 shadow-sm">
                <CardContent className="py-5">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{s.label}</p>
                  <p className="mt-2 text-2xl font-bold tracking-tight text-foreground tabular-nums">{s.value}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{s.note}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-primary/15 bg-primary/[0.03] shadow-sm">
            <CardContent className="flex items-start gap-2.5 py-4 text-xs leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <p>Revenue counts only orders with a paid payment status. Unpaid, failed, or pending payment orders are excluded. Online payment integration (Task 14) is deferred, so revenue may be BDT 0 until real paid orders exist.</p>
            </CardContent>
          </Card>

          {state.orders.length === 0 ? (
            <Card className="border-dashed border-border/80">
              <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary"><Package className="size-6" aria-hidden="true" /></span>
                <div><p className="font-medium text-foreground">No orders for this batch yet</p><p className="mt-1 max-w-sm text-sm text-muted-foreground">Buyer orders for this harvest batch will appear here once they are placed.</p></div>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="hidden overflow-hidden rounded-xl border border-border/80 bg-card shadow-sm lg:block">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30 hover:bg-muted/30">
                      <TableHead>Buyer</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>District</TableHead>
                      <TableHead>Delivery address</TableHead>
                      <TableHead className="text-right">Qty (kg)</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Order status</TableHead>
                      <TableHead>Payment status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {state.orders.map((o) => (
                      <TableRow key={o._id}>
                        <TableCell className="font-medium text-foreground">{o.buyerName}</TableCell>
                        <TableCell className="tabular-nums">{o.buyerPhone}</TableCell>
                        <TableCell className="text-muted-foreground">{o.deliveryDistrict}</TableCell>
                        <TableCell className="max-w-[240px] text-muted-foreground">{o.deliveryAddress}</TableCell>
                        <TableCell className="text-right tabular-nums">{formatKg(o.quantityKg)}</TableCell>
                        <TableCell className="text-right font-medium tabular-nums">{formatBdt(o.totalAmount)}</TableCell>
                        <TableCell><Badge variant="outline" className={cn("font-medium", ORDER_STATUS_BADGE_CLASS[o.status])}>{ORDER_STATUS_LABELS[o.status] ?? o.status}</Badge></TableCell>
                        <TableCell><Badge variant="outline" className={cn("font-medium", PAYMENT_STATUS_BADGE_CLASS[o.paymentStatus])}>{PAYMENT_STATUS_LABELS[o.paymentStatus] ?? o.paymentStatus}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="grid gap-4 lg:hidden">
                {state.orders.map((o) => (
                  <Card key={o._id} className="border-border/80 shadow-sm">
                    <CardContent className="space-y-3 py-4">
                      <div className="flex items-start justify-between gap-2">
                        <div><p className="font-semibold text-foreground">{o.buyerName}</p><p className="text-xs text-muted-foreground tabular-nums">{o.buyerPhone}</p></div>
                        <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      </div>
                      <p className="text-sm text-muted-foreground">{o.deliveryAddress}, {o.deliveryDistrict}</p>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant="outline" className={cn("font-medium", ORDER_STATUS_BADGE_CLASS[o.status])}>{ORDER_STATUS_LABELS[o.status] ?? o.status}</Badge>
                        <Badge variant="outline" className={cn("font-medium", PAYMENT_STATUS_BADGE_CLASS[o.paymentStatus])}>{PAYMENT_STATUS_LABELS[o.paymentStatus] ?? o.paymentStatus}</Badge>
                      </div>
                      <dl className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-sm">
                        <div><dt className="text-xs text-muted-foreground">Quantity</dt><dd className="font-medium tabular-nums">{formatKg(o.quantityKg)}</dd></div>
                        <div><dt className="text-xs text-muted-foreground">Amount</dt><dd className="font-medium tabular-nums">{formatBdt(o.totalAmount)}</dd></div>
                      </dl>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
