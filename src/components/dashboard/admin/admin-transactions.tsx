"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CreditCard, RefreshCw, Wallet } from "lucide-react";
import { apiFetch, ApiAuthError } from "@/lib/api";
import { formatBdt, formatDateTime } from "@/lib/dashboard";
import type { AdminPaymentsResponse } from "@/lib/dashboard-admin";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: AdminPaymentsResponse };

function paymentStatusBadge(status: string) {
  const normalized = status.toUpperCase();
  const className =
    normalized === "VALID"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300"
      : normalized === "FAILED" || normalized === "CANCELLED"
        ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
        : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300";
  return (
    <Badge variant="outline" className={cn("font-medium", className)}>
      {status || "Unknown"}
    </Badge>
  );
}

export function AdminTransactions() {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setState({ status: "loading" });
      try {
        const params = new URLSearchParams({ page: String(page), limit: "20" });
        const res = await apiFetch(`/api/admin/payments?${params.toString()}`, { method: "GET", cache: "no-store" });
        const payload = (await res.json().catch(() => null)) as AdminPaymentsResponse & { message?: string } | null;
        if (!res.ok || !payload) {
          throw new Error(payload?.message || "Couldn't load transactions.");
        }
        if (!cancelled) setState({ status: "ready", data: payload });
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiAuthError) {
          setState({ status: "error", message: err.message || "Your session expired. Please log in again." });
          return;
        }
        setState({ status: "error", message: err instanceof Error ? err.message : "Couldn't load transactions." });
      }
    }
    load();
    return () => { cancelled = true; };
  }, [page, reloadKey]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Transactions</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Real payment records and valid revenue. Failed and cancelled payments never count toward revenue.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => setReloadKey((k) => k + 1)} disabled={state.status === "loading"}>
          <RefreshCw className={cn("size-4", state.status === "loading" && "animate-spin")} aria-hidden="true" /> Refresh
        </Button>
      </div>

      {state.status === "loading" ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
          </div>
          <Card className="border-border/80">
            <CardContent className="space-y-3 py-6">
              {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </CardContent>
          </Card>
        </>
      ) : state.status === "error" ? (
        <Card className="border-destructive/20 bg-destructive/[0.03]">
          <CardContent className="flex flex-col items-start gap-4 py-8 sm:flex-row sm:items-center">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-foreground">Couldn&apos;t load transactions</p>
              <p className="mt-1 text-sm text-muted-foreground">{state.message}</p>
            </div>
            <Button type="button" variant="outline" onClick={() => setReloadKey((k) => k + 1)}>
              <RefreshCw className="size-4" aria-hidden="true" /> Try again
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="border-border/80 shadow-sm">
              <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
                <div className="space-y-1">
                  <CardDescription className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Valid Payment Revenue</CardDescription>
                  <CardTitle className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    {formatBdt(state.data.validRevenueBdt)}
                  </CardTitle>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Wallet className="size-5" aria-hidden="true" />
                </span>
              </CardHeader>
              <CardContent>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Sum of <span className="font-medium">VALID</span> payment records only.
                </p>
              </CardContent>
            </Card>
            <Card className="border-border/80 shadow-sm">
              <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
                <div className="space-y-1">
                  <CardDescription className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Valid Payments</CardDescription>
                  <CardTitle className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    {state.data.validPaymentCount}
                  </CardTitle>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/25 text-[#7a4a1e]">
                  <CreditCard className="size-5" aria-hidden="true" />
                </span>
              </CardHeader>
              <CardContent>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {state.data.paymentIntegrationPending
                    ? "Payment integration has not been connected yet."
                    : "Count of payment records with VALID status."}
                </p>
              </CardContent>
            </Card>
          </div>

          {state.data.paymentIntegrationPending ? (
            <Card className="border-dashed border-amber-300 bg-amber-50/50 dark:border-amber-900/50 dark:bg-amber-950/20">
              <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                  <CreditCard className="size-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-medium text-foreground">Payment integration pending</p>
                  <p className="mt-1 max-w-lg text-sm text-muted-foreground">
                    {state.data.message ||
                      "Online payment integration is not connected yet. No payment records or revenue are available."}
                  </p>
                </div>
                <p className="max-w-lg text-xs text-muted-foreground">
                  This table will display real transaction IDs, order IDs, buyer and operator emails, crop names, amounts, currency, payment status, and creation dates once payment records exist.
                </p>
              </CardContent>
            </Card>
          ) : state.data.payments.length === 0 ? (
            <Card className="border-dashed border-border/80">
              <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <CreditCard className="size-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-medium text-foreground">No transactions yet</p>
                  <p className="mt-1 max-w-sm text-sm text-muted-foreground">Real payment records will appear here once payments are made.</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="hidden overflow-hidden rounded-xl border border-border/80 bg-card shadow-sm lg:block">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30 hover:bg-muted/30">
                      <TableHead>Transaction ID</TableHead>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Buyer</TableHead>
                      <TableHead>Operator</TableHead>
                      <TableHead>Crop</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {state.data.payments.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell className="font-mono text-xs text-foreground">{payment.tranId || payment.id}</TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">{payment.orderId || "-"}</TableCell>
                        <TableCell className="text-muted-foreground">{payment.buyerEmail || "-"}</TableCell>
                        <TableCell className="text-muted-foreground">{payment.operatorEmail || "-"}</TableCell>
                        <TableCell className="text-muted-foreground">{payment.cropName || "-"}</TableCell>
                        <TableCell className="text-right font-medium tabular-nums">{formatBdt(payment.amount)} {payment.currency || "BDT"}</TableCell>
                        <TableCell>{paymentStatusBadge(payment.status)}</TableCell>
                        <TableCell className="text-muted-foreground">{formatDateTime(payment.createdAt ?? undefined)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="grid gap-4 lg:hidden">
                {state.data.payments.map((payment) => (
                  <Card key={payment.id} className="border-border/80 shadow-sm">
                    <CardContent className="space-y-2 p-4 text-sm">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-mono text-xs font-medium text-foreground">{payment.tranId || payment.id}</p>
                          <p className="text-xs text-muted-foreground">Order {payment.orderId || "-"}</p>
                        </div>
                        {paymentStatusBadge(payment.status)}
                      </div>
                      <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                        <div><dt className="text-muted-foreground">Buyer</dt><dd className="truncate font-medium text-foreground">{payment.buyerEmail || "-"}</dd></div>
                        <div><dt className="text-muted-foreground">Operator</dt><dd className="truncate font-medium text-foreground">{payment.operatorEmail || "-"}</dd></div>
                        <div><dt className="text-muted-foreground">Crop</dt><dd className="font-medium text-foreground">{payment.cropName || "-"}</dd></div>
                        <div><dt className="text-muted-foreground">Amount</dt><dd className="font-medium text-foreground">{formatBdt(payment.amount)} {payment.currency || "BDT"}</dd></div>
                        <div className="col-span-2"><dt className="text-muted-foreground">Created</dt><dd className="font-medium text-foreground">{formatDateTime(payment.createdAt ?? undefined)}</dd></div>
                      </dl>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {state.data.meta.totalPages > 1 && (
                <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
                  <p>{state.data.meta.total} record{state.data.meta.total === 1 ? "" : "s"}</p>
                  <div className="flex items-center gap-2">
                    <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</Button>
                    <span>Page {state.data.meta.page} of {state.data.meta.totalPages}</span>
                    <Button type="button" variant="outline" size="sm" disabled={page >= state.data.meta.totalPages} onClick={() => setPage((p) => Math.min(state.data.meta.totalPages, p + 1))}>Next</Button>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
