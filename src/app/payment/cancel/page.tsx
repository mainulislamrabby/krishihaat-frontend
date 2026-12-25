import { Suspense } from "react";
import { PaymentResult } from "@/components/payment/payment-result";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * `/payment/cancel` (Task 14, Step 6). Landing here does NOT mean the
 * payment was cancelled — the visible result is derived from the
 * authenticated backend data inside `PaymentResult`.
 */
export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <div
          className="space-y-4"
          role="status"
          aria-label="Verifying transaction"
        >
          <Skeleton className="mx-auto size-16 rounded-full" />
          <Skeleton className="mx-auto h-6 w-56" />
          <Skeleton className="mx-auto h-4 w-72 max-w-full" />
        </div>
      }
    >
      <PaymentResult variant="cancel" />
    </Suspense>
  );
}
