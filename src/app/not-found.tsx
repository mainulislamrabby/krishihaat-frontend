import Link from "next/link";
import { ArrowLeft, Sprout, Wheat } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

/**
 * Global 404 page for unknown routes. Rendered inside the root layout, so the
 * KrishiHaat navbar and footer remain available. The batch-specific
 * `src/app/batches/[id]/not-found.tsx` continues to handle missing batches.
 */
export default function NotFound() {
  return (
    <section
      aria-labelledby="not-found-heading"
      className="relative isolate overflow-hidden"
    >
      {/* Subtle sage field-glow matching the homepage / assistant heroes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_0%,rgba(132,169,140,0.28),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/2 h-64 w-[120%] -translate-x-1/2 rounded-[100%] border-t border-primary/15 bg-primary/5"
      />

      <div className="relative mx-auto flex min-h-[calc(100vh-16rem)] w-full max-w-3xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6 lg:px-8 lg:py-20">
        <span
          className="flex size-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg sm:size-20"
          aria-hidden="true"
        >
          <Sprout className="size-8 sm:size-10" />
        </span>

        <p
          aria-hidden="true"
          className="mt-6 select-none text-8xl font-bold leading-none tracking-tighter text-primary/25 sm:text-9xl lg:text-[10rem]"
        >
          404
        </p>

        <h1
          id="not-found-heading"
          className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
        >
          Page Not Found
        </h1>
        <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground">
          We couldn&apos;t find the page you were looking for. It may have moved,
          or the harvest trail may have ended — let&apos;s get you back to fresh
          produce.
        </p>

        <div className="mt-8 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center">
          <Link
            href="/"
            className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-auto")}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Home
          </Link>
          <Link
            href="/batches"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "w-full sm:w-auto",
            )}
          >
            <Wheat className="size-4" aria-hidden="true" />
            Explore Crops
          </Link>
        </div>
      </div>
    </section>
  );
}
