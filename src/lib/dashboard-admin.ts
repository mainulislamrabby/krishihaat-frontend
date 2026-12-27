import type { BatchStatus } from "@/lib/dashboard-operator";

/** Shared types and display helpers for the Task 19 admin dashboard. */

export const CROP_CATEGORIES = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
] as const;

export type CropCategory = (typeof CROP_CATEGORIES)[number];

export type AdminCropRecord = {
  _id: string;
  name: string;
  category: CropCategory | string;
  image: string;
  season: string;
  description: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type AdminCropsResponse = {
  crops: AdminCropRecord[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};

export type AdminUserRole = "user" | "operator" | "admin";

export type AdminUserRecord = {
  id: string;
  name: string;
  email: string;
  role: AdminUserRole;
  phone: string;
  district: string;
  address: string;
  farmName: string;
  isVerified: boolean;
  createdAt: string | null;
  updatedAt: string | null;
};

export type AdminUsersResponse = {
  users: AdminUserRecord[];
  meta: { total: number; page: number; limit: number; totalPages: number };
};

export type AdminBatchRecord = {
  _id: string;
  title: string;
  cropId: string;
  cropName: string;
  category: string;
  operatorId: string;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
  district: string;
  totalKg: number;
  availableKg: number;
  minOrderKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  harvestDate: string;
  image: string;
  description: string;
  status: BatchStatus;
  createdAt: string;
};

export type AdminBatchesResponse = {
  batches: AdminBatchRecord[];
  meta: { total: number; page: number; limit: number; totalPages: number };
};

export type AdminPaymentRecord = {
  id: string;
  tranId: string;
  orderId: string;
  buyerEmail: string;
  operatorEmail: string;
  cropName: string;
  amount: number;
  currency: string;
  status: string;
  createdAt: string | null;
};

export type AdminPaymentsResponse = {
  payments: AdminPaymentRecord[];
  meta: { total: number; page: number; limit: number; totalPages: number };
  validRevenueBdt: number;
  validPaymentCount: number;
  revenueBasis: string;
  paymentIntegrationPending: boolean;
  message?: string;
};

export type AdminStats = {
  totalUsers: number;
  totalOperators: number;
  pendingOperatorVerifications: number;
  totalCrops: number;
  totalBatches: number;
  openBatches: number;
  totalOrders: number;
  validPaymentRevenueBdt: number;
};

export type AdminMonthlyPoint = {
  month: string;
  orders: number;
  validRevenueBdt: number;
};

export type AdminChartBasis = {
  orders: string;
  revenue: string;
  timezone: string;
};

export type AdminStatsResponse = {
  stats: AdminStats;
  validPaymentCount: number;
  revenueBasis: string;
  paymentIntegrationPending: boolean;
  monthly?: AdminMonthlyPoint[];
  chartBasis?: AdminChartBasis;
};

export const USER_ROLE_LABELS: Record<AdminUserRole, string> = {
  user: "Buyer",
  operator: "Operator",
  admin: "Admin",
};

export const USER_ROLE_BADGE_CLASS: Record<AdminUserRole, string> = {
  user: "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900/50 dark:bg-sky-950/40 dark:text-sky-300",
  operator:
    "border-primary/20 bg-primary/10 text-primary dark:border-primary/30 dark:bg-primary/15",
  admin:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300",
};

export function operatorVerificationLabel(role: AdminUserRole, isVerified: boolean): string {
  if (role !== "operator") return "N/A";
  return isVerified ? "Verified" : "Unverified";
}
