import {
  formatHarvestDate,
  formatPrice,
  type SampleBatch,
} from "@/lib/sample-batches";

/**
 * Derived availability state for a batch.
 *
 * - "expired": the expected harvest date has passed — pre-orders closed
 *   (mirrors the server-side BATCH_EXPIRED guard on POST /api/orders)
 * - "sold-out": nothing left to reserve (availableKg exhausted)
 * - "not-open": pre-ordering has not started yet (coming-soon)
 * - "almost-filled": open, but the remaining quantity is low
 * - "open": pre-orders are open
 */
export type AvailabilityState =
  | "open"
  | "almost-filled"
  | "sold-out"
  | "not-open"
  | "expired";

/** Today's calendar date as "yyyy-mm-dd" (local time, no timezone drift). */
function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function getAvailability(batch: SampleBatch): AvailabilityState {
  // Same guard order as the backend's POST /api/orders checks:
  // expired → sold-out → not-open → almost-filled → open.
  if (batch.harvestDate < todayIso()) return "expired";
  if (batch.availableKg <= 0) return "sold-out";
  if (batch.status === "coming-soon") return "not-open";
  if (batch.status === "almost-filled") return "almost-filled";
  return "open";
}

/** Short, human-readable message describing the availability state. */
export function availabilityMessage(
  state: AvailabilityState,
  batch: SampleBatch,
): string {
  switch (state) {
    case "expired":
      return `This batch's harvest date has passed (${formatHarvestDate(batch.harvestDate)}) — pre-orders are closed.`;
    case "sold-out":
      return "This batch is fully sold out — no quantity is left to reserve.";
    case "not-open":
      return `Pre-orders open soon. Check back closer to the harvest date (${formatHarvestDate(batch.harvestDate)}).`;
    case "almost-filled":
      return `Selling fast — only ${formatPrice(batch.availableKg)} kg is still available.`;
    case "open":
      return "Pre-orders are open. Reserve your share before the harvest.";
  }
}

/** Whether the pre-order CTA can be enabled for this state. */
export function canPreOrder(state: AvailabilityState): boolean {
  return state === "open" || state === "almost-filled";
}
