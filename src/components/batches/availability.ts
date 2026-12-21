import {
  formatHarvestDate,
  formatPrice,
  type SampleBatch,
} from "@/lib/sample-batches";

/**
 * Derived availability state for a batch.
 *
 * - "sold-out": nothing left to reserve (availableKg exhausted)
 * - "not-open": pre-ordering has not started yet (coming-soon)
 * - "almost-filled": open, but the remaining quantity is low
 * - "open": pre-orders are open
 */
export type AvailabilityState =
  | "open"
  | "almost-filled"
  | "sold-out"
  | "not-open";

export function getAvailability(batch: SampleBatch): AvailabilityState {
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
