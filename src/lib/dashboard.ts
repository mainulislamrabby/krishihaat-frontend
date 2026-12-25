export type OrderStatus =
  | "pending"
  | "confirmed"
  | "dispatched"
  | "delivered"
  | "failed"
  | "cancelled";

export type PaymentStatus = "unpaid" | "paid" | "refund_pending";

/** Gateway payment record statuses (Payment.status — never Order.paymentStatus). */
export type GatewayPaymentStatus = "VALID" | "FAILED" | "CANCELLED";

/** One record from `GET /api/payments/my` (server-managed fields only). */
export type PaymentRecord = {
  _id: string;
  orderId: string;
  tranId: string;
  valId?: string;
  amount: number;
  currency: string;
  status: GatewayPaymentStatus;
  cardType?: string;
  buyerEmail: string;
  operatorEmail: string;
  cropName: string;
  batchId?: string;
  createdAt: string;
};

export type PaymentsResponse = {
  payments: PaymentRecord[];
  total: number;
  page: number;
  totalPages: number;
};

export const GATEWAY_STATUS_LABELS: Record<GatewayPaymentStatus, string> = {
  VALID: "VALID",
  FAILED: "FAILED",
  CANCELLED: "CANCELLED",
};

export const GATEWAY_STATUS_BADGE_CLASS: Record<GatewayPaymentStatus, string> = {
  VALID: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300",
  FAILED: "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300",
  CANCELLED:
    "border-stone-200 bg-stone-100 text-stone-700 dark:border-stone-800 dark:bg-stone-900/60 dark:text-stone-300",
};

export type OrderRecord = {
  _id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  image: string;
  harvestDate: string;
  operatorEmail: string;
  farmName: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  tranId: string;
  createdAt: string;
};

export type OrdersResponse = {
  orders: OrderRecord[];
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  dispatched: "Dispatched",
  delivered: "Delivered",
  failed: "Failed",
  cancelled: "Cancelled",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  paid: "Paid",
  refund_pending: "Refund Pending",
};

export const ORDER_STATUS_BADGE_CLASS: Record<OrderStatus, string> = {
  pending:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300",
  confirmed:
    "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300",
  dispatched:
    "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900/50 dark:bg-sky-950/40 dark:text-sky-300",
  delivered:
    "border-primary/20 bg-primary/10 text-primary dark:border-primary/30 dark:bg-primary/15",
  failed:
    "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300",
  cancelled:
    "border-stone-200 bg-stone-100 text-stone-700 dark:border-stone-800 dark:bg-stone-900/60 dark:text-stone-300",
};

export const PAYMENT_STATUS_BADGE_CLASS: Record<PaymentStatus, string> = {
  unpaid:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300",
  paid:
    "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300",
  refund_pending:
    "border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-900/50 dark:bg-orange-950/40 dark:text-orange-300",
};

export function formatBdt(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `BDT ${safe.toLocaleString("en-BD", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function formatKg(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toLocaleString("en-BD", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} kg`;
}

export function formatDate(value: string | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value: string | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function isActiveOrder(status: OrderStatus): boolean {
  return status === "confirmed" || status === "dispatched";
}

export function countsTowardKgPurchased(status: OrderStatus): boolean {
  return status === "confirmed" || status === "dispatched" || status === "delivered";
}

export function computeUserOrderStats(orders: OrderRecord[]) {
  const totalOrders = orders.length;
  const activeOrders = orders.filter((o) => isActiveOrder(o.status)).length;
  const totalKgPurchased = orders
    .filter((o) => countsTowardKgPurchased(o.status))
    .reduce((sum, o) => sum + (Number(o.quantityKg) || 0), 0);
  // Total spent: sum totalAmount from orders whose paymentStatus is paid.
  const totalSpent = orders
    .filter((o) => o.paymentStatus === "paid")
    .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

  return { totalOrders, activeOrders, totalKgPurchased, totalSpent };
}

export function sortOrdersNewest(orders: OrderRecord[]): OrderRecord[] {
  return [...orders].sort((a, b) => {
    const ta = new Date(a.createdAt).getTime() || 0;
    const tb = new Date(b.createdAt).getTime() || 0;
    return tb - ta;
  });
}
