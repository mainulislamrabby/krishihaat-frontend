import { Sprout } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Root-segment loading UI. Next.js renders this whenever a route under `/`
 * is suspended, inside the root layout (navbar + footer stay mounted).
 * Existing page/client-level skeletons handle their own loading states and
 * are unaffected by this fallback.
 */
export default function Loading() {
  return (
    <section
      role="status"
      aria-live="polite"
      aria-label="Loading KrishiHaat"
      className="relative isolate overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(132,169,140,0.28),transparent_70%)]"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex min-h-[42vh] flex-col items-center justify-center text-center">
          <span className="flex size-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg sm:size-20">
            <Sprout className="size-8 sm:size-10" aria-hidden="true" />
          </span>

          <div className="mt-6 flex items-center gap-2.5 text-primary" aria-hidden="true">
            <svg
              className="size-5 animate-spin motion-reduce:animate-none"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-90"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              />
            </svg>
            <span className="text-sm font-semibold tracking-wide">KrishiHaat</span>
          </div>

          <p className="mt-3 text-base font-medium text-foreground sm:text-lg">
            Preparing your experience...
          </p>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            Bringing fresh harvests and local farmers your way.
          </p>
        </div>

        {/* Subtle marketplace card placeholders */}
        <div
          aria-hidden="true"
          className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-border bg-card/70 p-4 shadow-sm"
            >
              <Skeleton className="h-44 w-full rounded-xl motion-reduce:animate-none" />
              <div className="mt-4 space-y-2.5">
                <Skeleton className="h-4 w-3/4 motion-reduce:animate-none" />
                <Skeleton className="h-3 w-1/2 motion-reduce:animate-none" />
                <Skeleton className="h-8 w-full motion-reduce:animate-none" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
