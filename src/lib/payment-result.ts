import type { OrderStatus } from "./dashboard";

/**
 * Payment result derivation (Task 14, Step 6).
 *
 * Pure, framework-free logic shared by the `/payment/{success,fail,cancel}`
 * result pages: the displayed state is derived from the AUTHENTICATED
 * buyer's own server-side records (`GET /api/payments/my` +
 * `GET /api/orders/my-orders` matched by `tran_id`).
 *
 * Invariants:
 * - `tran_id` is only a lookup hint — never proof of payment;
 * - the URL section the gateway redirected to is NEVER an input here, so
 *   landing on `/payment/fail` cannot label a successful payment as failed
 *   (and vice versa);
 * - a Payment record (server-verified by the callback/IPN flow) always
 *   wins over an Order record; without a record, the Order's own status
 *   decides (`pending` → not confirmed yet, `failed`/`cancelled` → negative,
 *   paid lifecycle states → success).
 */

/** Derived display state for a transaction reference. */
export type DerivedKind =
  | "success"
  | "failed"
  | "cancelled"
  | "pending"
  | "unknown";

export type DerivedResult = {
  kind: DerivedKind;
  tranId: string;
  amount?: number;
  orderStatus?: OrderStatus;
  recordedAt?: string;
};

/**
 * Pure derivation: a payment record wins over an order record; the URL
 * variant is never consulted.
 */
export function deriveResult(
  tranId: string,
  payments: Record<string, unknown>[],
  orders: Record<string, unknown>[],
): DerivedResult {
  const payment = payments.find((entry) => entry.tranId === tranId) as
    | {
        status?: string;
        amount?: number;
        createdAt?: string;
      }
    | undefined;
  if (payment) {
    const base = {
      tranId,
      amount: typeof payment.amount === "number" ? payment.amount : undefined,
      recordedAt: payment.createdAt,
    };
    if (payment.status === "VALID") return { kind: "success", ...base };
    if (payment.status === "FAILED") return { kind: "failed", ...base };
    if (payment.status === "CANCELLED") return { kind: "cancelled", ...base };
  }

  const order = orders.find((entry) => entry.tranId === tranId) as
    | {
        status?: OrderStatus;
        totalAmount?: number;
      }
    | undefined;
  if (order) {
    const base = {
      tranId,
      amount:
        typeof order.totalAmount === "number" ? order.totalAmount : undefined,
      orderStatus: order.status,
    };
    if (order.status === "pending") return { kind: "pending", ...base };
    if (order.status === "failed") return { kind: "failed", ...base };
    if (order.status === "cancelled") return { kind: "cancelled", ...base };
    // confirmed / dispatched / delivered are paid lifecycle states.
    return { kind: "success", ...base };
  }

  return { kind: "unknown", tranId };
}
