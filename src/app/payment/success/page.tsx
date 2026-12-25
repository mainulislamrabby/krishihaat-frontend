import { Suspense } from "react";
import { PaymentResult } from "@/components/payment/payment-result";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * `/payment/success` (Task 14, Step 6). The section is only the
 * gateway's redirect target — the visible result is derived from the
 * authenticated backend data inside `PaymentResult`. `useSearchParams`
 * is wrapped in Suspense as required for prerendering.
 */
export default function PaymentSuccessPage() {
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
      <PaymentResult variant="success" />
    </Suspense>
  );
}
