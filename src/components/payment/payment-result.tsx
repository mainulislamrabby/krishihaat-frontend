"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Clock,
  HelpCircle,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { apiFetch, ApiAuthError } from "@/lib/api";
import {
  formatBdt,
  formatDateTime,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/dashboard";
import {
  deriveResult,
  type DerivedKind,
  type DerivedResult,
} from "@/lib/payment-result";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Payment result page body (Task 14, Step 6).
 *
 * The `variant` prop is ONLY the URL section the gateway redirected to
 * (`/payment/success|fail|cancel`) — it never determines what is shown.
 * The displayed state is derived from the authenticated buyer's own
 * server-side records (`GET /api/payments/my` + `GET /api/orders/my-orders`
 * matched by `tran_id`); `tran_id` is a lookup hint, never proof.
 */

export type ResultVariant = "success" | "fail" | "cancel";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; result: DerivedResult };

type ResultCopy = {
  icon: typeof CheckCircle2;
  iconClass: string;
  title: string;
  description: string;
};

const RESULT_COPY: Record<DerivedKind, ResultCopy> = {
  success: {
    icon: CheckCircle2,
    iconClass:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
    title: "Payment successful",
    description:
      "Your payment was verified by the gateway and your pre-order is confirmed.",
  },
  refund_pending: {
    icon: Clock,
    iconClass:
      "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
    title: "Payment received — refund pending",
    description:
      "Your payment was successfully validated, but the harvest is no longer available. Your order could not be confirmed, and a refund is pending.",
  },
  failed: {
    icon: XCircle,
    iconClass:
      "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300",
    title: "Payment failed",
    description:
      "This payment did not complete. No amount was captured for this transaction — you can try again from the batch page.",
  },
  cancelled: {
    icon: Ban,
    iconClass:
      "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300",
    title: "Payment cancelled",
    description:
      "This transaction was cancelled. No payment was recorded for it.",
  },
  pending: {
    icon: Clock,
    iconClass:
      "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
    title: "Payment not confirmed yet",
    description:
      "We couldn't find a completed payment for this transaction yet. If you just paid, it may take a moment to confirm — check back shortly.",
  },
  unknown: {
    icon: HelpCircle,
    iconClass: "bg-muted text-muted-foreground",
    title: "Transaction not found",
    description:
      "We couldn't find a transaction with this reference in your account. If you completed a payment, it will appear in your payment history.",
  },
};

/** Fetch every page of one paginated "my" endpoint. */
async function fetchAllPages(
  path: "orders" | "payments",
): Promise<Record<string, unknown>[]> {
  const key = path === "orders" ? "orders" : "payments";
  const collected: Record<string, unknown>[] = [];
  let page = 1;
  let totalPages = 1;
  while (page <= totalPages) {
    const res = await apiFetch(
      `/api/${path === "orders" ? "orders/my-orders" : "payments/my"}?page=${page}&limit=100`,
      { method: "GET", cache: "no-store" },
    );
    const payload = (await res.json().catch(() => null)) as
      | Record<string, unknown>
      | null;
    if (!res.ok) {
      const message =
        payload && typeof payload.message === "string"
          ? payload.message
          : "The server couldn't verify this transaction right now.";
      throw new Error(message);
    }
    const chunk = payload && Array.isArray(payload[key]) ? payload[key] : [];
    collected.push(...(chunk as Record<string, unknown>[]));
    const meta = payload?.meta as { totalPages?: number } | undefined;
    const bodyTotalPages =
      path === "payments"
        ? Number((payload as { totalPages?: number } | null)?.totalPages)
        : Number(meta?.totalPages);
    totalPages = Number.isFinite(bodyTotalPages) && bodyTotalPages > 0 ? bodyTotalPages : 1;
    page += 1;
    if (chunk.length === 0) break;
  }
  return collected;
}

function LoadingCard() {
  return (
    <Card className="border-border/80" role="status" aria-label="Verifying transaction">
      <CardContent className="flex flex-col items-center gap-4 px-6 py-14 text-center">
        <Skeleton className="size-14 rounded-full" />
        <Skeleton className="h-6 w-56" />
        <Skeleton className="h-4 w-72 max-w-full" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </CardContent>
    </Card>
  );
}

function ErrorCard({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Card className="border-destructive/20 bg-destructive/[0.03]">
      <CardContent className="flex flex-col items-center gap-4 px-6 py-12 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle className="size-6" aria-hidden="true" />
        </span>
        <h1 className="text-xl font-semibold text-foreground">
          Couldn&apos;t verify this transaction
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          {message}
        </p>
        <Button type="button" variant="outline" onClick={onRetry}>
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </Button>
      </CardContent>
    </Card>
  );
}

export function PaymentResult({ variant }: { variant: ResultVariant }) {
  const searchParams = useSearchParams();
  const tranId = (searchParams.get("tran_id") ?? "").trim();
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setState({ status: "loading" });
      try {
        const [payments, orders] = await Promise.all([
          fetchAllPages("payments"),
          fetchAllPages("orders"),
        ]);
        if (cancelled) return;
        setState({
          status: "ready",
          result: tranId
            ? deriveResult(tranId, payments, orders)
            : { kind: "unknown", tranId: "" },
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
                : "Something went wrong while verifying this transaction.",
        });
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [tranId, reloadKey]);

  if (state.status === "loading") return <LoadingCard />;
  if (state.status === "error") {
    return (
      <ErrorCard
        message={state.message}
        onRetry={() => setReloadKey((key) => key + 1)}
      />
    );
  }

  const { result } = state;
  const copy = RESULT_COPY[result.kind];
  const Icon = copy.icon;
  const hasOrder = Boolean(result.orderStatus);

  return (
    <div className="space-y-6">
      <Card className="border-border/80 shadow-sm">
        <CardContent className="flex flex-col items-center px-6 py-12 text-center">
          <span
            className={cn(
              "flex size-16 items-center justify-center rounded-full",
              copy.iconClass,
            )}
          >
            <Icon className="size-8" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground">
            {copy.title}
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            {copy.description}
          </p>

          <dl className="mt-6 w-full max-w-md space-y-2 rounded-xl border border-border/70 bg-muted/40 px-4 py-3 text-left text-sm">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-muted-foreground">Transaction ID</dt>
              <dd className="truncate font-mono text-xs text-foreground">
                {result.tranId || "—"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-muted-foreground">Amount</dt>
              <dd className="font-medium tabular-nums text-foreground">
                {typeof result.amount === "number"
                  ? formatBdt(result.amount)
                  : "—"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-muted-foreground">Order status</dt>
              <dd className="font-medium text-foreground">
                {hasOrder && result.orderStatus
                  ? ORDER_STATUS_LABELS[result.orderStatus]
                  : "—"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-muted-foreground">Payment status</dt>
              <dd className="font-medium text-foreground">
                {result.paymentStatus
                  ? PAYMENT_STATUS_LABELS[result.paymentStatus]
                  : "—"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-muted-foreground">Recorded</dt>
              <dd className="text-foreground">
                {formatDateTime(result.recordedAt)}
              </dd>
            </div>
          </dl>

          <p className="mt-4 max-w-md text-xs leading-relaxed text-muted-foreground">
            This result was verified from your KrishiHaat account&apos;s
            server-side records{result.tranId ? " using the returned transaction reference" : ""}
            {variant !== "success"
              ? ` — you arrived from the gateway's “${variant}” redirect`
              : ""}
            . A gateway redirect on its own is never treated as proof of
            payment.
          </p>
        </CardContent>
      </Card>

      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href="/dashboard/user/payments"
          className={buttonVariants({ variant: "default" })}
        >
          View payment history
        </Link>
        <Link href="/dashboard/user/orders" className={buttonVariants({ variant: "outline" })}>
          My orders
        </Link>
        <Link href="/batches" className={buttonVariants({ variant: "outline" })}>
          Browse batches
        </Link>
      </div>
    </div>
  );
}
