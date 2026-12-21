import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

export default function BatchNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col items-center px-4 py-20 text-center sm:px-6 lg:px-8">
      <span
        className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary"
        aria-hidden="true"
      >
        <PackageSearch className="size-8" />
      </span>
      <p className="mt-6 text-xs font-semibold tracking-[0.2em] text-primary uppercase">
        Error 404
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Harvest Batch Not Found
      </h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
        The batch you are looking for does not exist or may no longer be
        available. Browse all current harvests to find something fresh.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/batches" className={cn(buttonVariants({ size: "lg" }))}>
          Browse Harvests
        </Link>
        <Link
          href="/"
          className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
