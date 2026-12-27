/**
 * Live harvest-batch API access + display mapping (Task 14, Step 6).
 *
 * The public backend endpoints (`GET /api/batches`, `GET /api/batches/:id`)
 * return raw batch documents. The UI (cards, detail page, filters, panel)
 * consumes the existing `SampleBatch` display shape, so `toDisplayBatch`
 * maps one into the other — no UI redesign, no duplicated fetch logic.
 *
 * These helpers use plain `fetch` (no auth): the endpoints are public, so
 * they are safe to call from both Server Components and Client Components
 * without pulling the Better Auth client into the server bundle.
 */

import type { SampleBatch } from "@/lib/sample-batches";

/** Base URL of the Express backend (no trailing slash). Mirrors lib/api.ts. */
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000"
).replace(/\/+$/, "");

/** Raw batch document as returned by the backend (camelCase JSON). */
export type ApiBatchDoc = {
  _id: string;
  title: string;
  cropName: string;
  category: string;
  operatorName?: string;
  farmName?: string;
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
  status: string;
  createdAt?: string;
};

/** Sort options shared by the public list API and the toolbar. */
export type BatchSortKey = "newest" | "earliest" | "price-asc" | "price-desc";

/** Optional server-side search/filter/sort criteria for GET /api/batches. */
export type BatchListParams = {
  search?: string;
  category?: string;
  district?: string;
  sort?: BatchSortKey;
};

/** Result of a single-batch lookup: found, missing (404) or transport error. */
export type BatchLookup =
  | { outcome: "found"; batch: ApiBatchDoc }
  | { outcome: "not-found" }
  | { outcome: "error"; message: string };

/** Map "2027-06-05T00:00:00.000Z" (or "2027-06-05") to "2027-06-05". */
function isoDateOnly(value: string): string {
  return value.slice(0, 10);
}

/**
 * Map a backend batch document onto the existing display shape used by
 * BatchCard / the detail page / the pre-order panel.
 *
 * - `status` is the DISPLAY status: every publicly listed batch is open
 *   in the backend, so it renders as "pre-order-open"; sold-out and
 *   expired states are derived by `availability.ts` from availableKg and
 *   harvestDate (exactly like the server-side order guards).
 * - `deliveryCharge` is the real per-order charge used by the live
 *   pre-order total.
 */
export function toDisplayBatch(doc: ApiBatchDoc): SampleBatch {
  const farm = typeof doc.farmName === "string" ? doc.farmName : "";
  const operator = typeof doc.operatorName === "string" ? doc.operatorName : "";
  return {
    id: doc._id,
    title: doc.title,
    crop: doc.cropName,
    category: doc.category as SampleBatch["category"],
    district: doc.district,
    harvestDate: isoDateOnly(doc.harvestDate),
    pricePerKg: doc.pricePerKg,
    availableKg: doc.availableKg,
    totalKg: doc.totalKg,
    minOrderKg: doc.minOrderKg,
    description: doc.description,
    delivery: `Delivery charge ৳${doc.deliveryCharge.toLocaleString("en-US")} per order`,
    deliveryCharge: doc.deliveryCharge,
    farmer: operator || farm || "Verified farmer",
    farmerBio: farm
      ? `Verified KrishiHaat operator of ${farm} in ${doc.district}.`
      : `Verified KrishiHaat operator in ${doc.district}.`,
    farm: farm || "KrishiHaat Farm",
    status: "pre-order-open",
    image: doc.image,
    imageAlt: doc.imageAlt || doc.title,
  };
}

/**
 * Fetch publicly listed (open) batches, optionally with server-side
 * search/filter/sort criteria. No-arg calls keep the original behavior.
 * Throws on transport or API failure; pass an AbortSignal to cancel.
 */
export async function fetchPublicBatches(
  params?: BatchListParams,
  signal?: AbortSignal,
): Promise<ApiBatchDoc[]> {
  const qs = new URLSearchParams();
  if (params?.search?.trim()) qs.set("search", params.search.trim());
  if (params?.category && params.category !== "all") {
    qs.set("category", params.category);
  }
  if (params?.district && params.district !== "all") {
    qs.set("district", params.district);
  }
  if (params?.sort) qs.set("sort", params.sort);

  const query = qs.toString();
  const res = await fetch(
    `${API_BASE_URL}/api/batches${query ? `?${query}` : ""}`,
    { cache: "no-store", signal },
  );
  if (!res.ok) {
    throw new Error("The server couldn't return the batch list right now.");
  }
  const payload = (await res.json()) as { batches?: ApiBatchDoc[] };
  return Array.isArray(payload.batches) ? payload.batches : [];
}

/**
 * Fetch one public batch. Never throws: transport failures and 404s are
 * returned as explicit outcomes so the page can show the right state.
 */
export async function fetchPublicBatch(id: string): Promise<BatchLookup> {
  if (!/^[0-9a-f]{24}$/i.test(id)) return { outcome: "not-found" };
  try {
    const res = await fetch(`${API_BASE_URL}/api/batches/${id}`, {
      cache: "no-store",
    });
    if (res.status === 404) return { outcome: "not-found" };
    if (!res.ok) {
      return {
        outcome: "error",
        message: "The server couldn't load this batch right now.",
      };
    }
    const payload = (await res.json()) as { batch?: ApiBatchDoc };
    if (!payload.batch) return { outcome: "not-found" };
    return { outcome: "found", batch: payload.batch };
  } catch {
    return {
      outcome: "error",
      message: "Couldn't reach the KrishiHaat server. Check your connection.",
    };
  }
}
