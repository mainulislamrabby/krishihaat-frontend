"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import { apiFetch, ApiAuthError } from "@/lib/api";
import {
  GATEWAY_STATUS_BADGE_CLASS,
  GATEWAY_STATUS_LABELS,
  formatBdt,
  formatDateTime,
  type PaymentRecord,
  type PaymentsResponse,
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

const COLUMNS = ["Batch / crop", "Amount", "Transaction ID", "Payment method", "Payment status", "Date"] as const;

const PAGE_SIZE = 10;

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; payments: PaymentRecord[]; total: number; totalPages: number };

/**
 * Payment History (Task 14, Step 6).
 *
 * Live data from `GET /api/payments/my` — authenticated, so the backend
 * only ever returns the signed-in buyer's own records. No mock records:
 * loading, error (with retry) and empty states are all handled, and the
 * table paginates through `page` / `totalPages`.
 */
export function UserPayments() {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setState({ status: "loading" });
      try {
        const res = await apiFetch(
          `/api/payments/my?page=${page}&limit=${PAGE_SIZE}`,
          { method: "GET", cache: "no-store" },
        );
        const payload = (await res.json().catch(() => null)) as
          | PaymentsResponse
          | { message?: string }
          | null;
        if (!res.ok) {
          const message =
            payload && typeof (payload as { message?: string }).message === "string"
              ? ((payload as { message?: string }).message as string)
              : "The server couldn't return your payments right now.";
          throw new Error(message);
        }
        const body = payload as PaymentsResponse | null;
        if (!body || !Array.isArray(body.payments)) {
          throw new Error("The server returned an unexpected response.");
        }
        if (cancelled) return;
        setState({
          status: "ready",
          payments: body.payments,
          total: Number(body.total) || 0,
          totalPages: Math.max(1, Number(body.totalPages) || 1),
        });
      } catch (err) {
        if (cancelled) return;
        setState({
          status: "error",
          message:
            err instanceof ApiAuthError
              ? err.message
              : err instanceof Error
                ? err.message
                : "Something went wrong while loading your payments.",
        });
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [page, reloadKey]);

  const retry = () => setReloadKey((key) => key + 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Payment History</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your payment records for KrishiHaat pre-orders.
        </p>
      </div>

      {state.status === "loading" ? (
        <div className="space-y-3" role="status" aria-label="Loading payment history">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="ml-auto h-5 w-24" />
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
          ))}
        </div>
      ) : state.status === "error" ? (
        <Card className="border-destructive/20 bg-destructive/[0.03]">
          <CardContent className="flex flex-col items-start gap-4 py-8 sm:flex-row sm:items-center">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-foreground">Couldn&apos;t load your payments</p>
              <p className="mt-1 text-sm text-muted-foreground">{state.message}</p>
            </div>
            <Button type="button" variant="outline" onClick={retry}>
              <RefreshCw className="size-4" aria-hidden="true" />
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : state.total === 0 ? (
        <Card className="border-border/80">
          <CardContent className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <CreditCard className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-base font-semibold text-foreground">No payments yet</h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              You haven&apos;t paid for a pre-order yet. Your verified payment
              records will appear here after you complete a payment.
            </p>
            <Link href="/batches" className={cn(buttonVariants({ variant: "default" }), "mt-5")}>
              <ShoppingBag className="size-4" aria-hidden="true" />
              Browse harvest batches
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border border-border bg-card md:block">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  {COLUMNS.map((col) => (
                    <TableHead key={col}>{col}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.payments.map((payment) => (
                  <TableRow key={payment._id}>
                    <TableCell>
                      <p className="font-medium text-foreground">
                        {payment.cropName || "Harvest batch"}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        Pre-order payment
                      </p>
                    </TableCell>
                    <TableCell className="font-medium tabular-nums">
                      {formatBdt(payment.amount)}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {payment.tranId}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {payment.cardType || "—"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={cn(
                          "border whitespace-nowrap",
                          GATEWAY_STATUS_BADGE_CLASS[payment.status],
                        )}
                      >
                        {GATEWAY_STATUS_LABELS[payment.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDateTime(payment.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile cards */}
          <div className="grid gap-3 md:hidden">
            {state.payments.map((payment) => (
              <Card key={payment._id} className="border-border/80 py-0 shadow-sm">
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium leading-snug text-foreground">
                        {payment.cropName || "Harvest batch"}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                        {payment.tranId}
                      </p>
                    </div>
                    <Badge
                      className={cn(
                        "border whitespace-nowrap",
                        GATEWAY_STATUS_BADGE_CLASS[payment.status],
                      )}
                    >
                      {GATEWAY_STATUS_LABELS[payment.status]}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Amount</p>
                      <p className="mt-0.5 font-medium tabular-nums text-foreground">
                        {formatBdt(payment.amount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Date</p>
                      <p className="mt-0.5 text-foreground">{formatDateTime(payment.createdAt)}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Payment method</p>
                      <p className="mt-0.5 text-foreground">{payment.cardType || "—"}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              Showing {state.payments.length} of {state.total} payment
              {state.total === 1 ? "" : "s"} · Page {page} of {state.totalPages}
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= state.totalPages}
                onClick={() => setPage((value) => value + 1)}
              >
                Next
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            Status values follow the verified gateway result:{" "}
            <span className="font-medium text-foreground/80">VALID</span>,{" "}
            <span className="font-medium text-foreground/80">FAILED</span>, or{" "}
            <span className="font-medium text-foreground/80">CANCELLED</span>.
          </p>
        </>
      )}
    </div>
  );
}
