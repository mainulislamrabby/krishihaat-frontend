export type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled";

export type BatchRecord = {
  _id: string;
  title: string;
  cropId: string;
  cropName: string;
  category: string;
  operatorId: string;
  operatorEmail: string;
  operatorName: string;
  farmName: string;
  district: string;
  totalKg: number;
  availableKg: number;
  minOrderKg: number;
  pricePerKg: number;
  harvestDate: string;
  description: string;
  image: string;
  imageAlt?: string;
  deliveryCharge: number;
  status: BatchStatus;
  createdAt: string;
  updatedAt: string;
};

export type BatchesResponse = { batches: BatchRecord[] };
export type BatchResponse = { batch: BatchRecord };

export const BATCH_STATUS_LABELS: Record<BatchStatus, string> = {
  open: "Open",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const BATCH_STATUS_BADGE_CLASS: Record<BatchStatus, string> = {
  open: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300",
  dispatched: "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900/50 dark:bg-sky-950/40 dark:text-sky-300",
  delivered: "border-primary/20 bg-primary/10 text-primary dark:border-primary/30 dark:bg-primary/15",
  cancelled: "border-stone-200 bg-stone-100 text-stone-700 dark:border-stone-800 dark:bg-stone-900/60 dark:text-stone-300",
};

export function soldKg(batch: Pick<BatchRecord, "totalKg" | "availableKg">): number {
  const total = Number(batch.totalKg) || 0;
  const available = Number(batch.availableKg) || 0;
  return Math.max(0, total - available);
}

export type OperatorStats = {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenueBdt: number;
  revenueBasis?: string;
  paymentIntegrationPending?: boolean;
  paidOrderCount?: number;
};

export type CropRecord = {
  _id: string;
  name: string;
  category: string;
  isActive?: boolean;
};
