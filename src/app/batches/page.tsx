import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { BatchesExplorer } from "@/components/batches/batches-explorer";

export const metadata: Metadata = {
  title: "Harvest Batches | KrishiHaat",
  description:
    "Explore upcoming harvest batches and pre-order fresh produce directly from verified farmers across Bangladesh.",
};

export default function BatchesPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <li>
            <Link
              href="/"
              className="transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Home
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-3.5" />
          </li>
          <li aria-current="page" className="font-medium text-foreground">
            Harvest Batches
          </li>
        </ol>
      </nav>

      <header className="mt-6 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Explore Fresh Harvests
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          Discover upcoming harvests and pre-order fresh produce directly from
          verified farmers — find your favourite crops, reserve them by the
          kilogram, and enjoy them straight from the farm after harvest.
        </p>
      </header>

      <div className="mt-8">
        <Suspense
          fallback={
            <div
              className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              role="status"
              aria-label="Loading harvest batches"
            >
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-80 animate-pulse rounded-2xl border border-border bg-muted/50"
                />
              ))}
            </div>
          }
        >
          <BatchesExplorer />
        </Suspense>
      </div>
    </div>
  );
}
