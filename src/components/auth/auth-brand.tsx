import Link from "next/link";
import { Sprout } from "lucide-react";
import { cn } from "cn";

/**
 * KrishiHaat logo + wordmark. Always links home so the auth pages have a
 * clear, consistent way back to the homepage.
 */
export function AuthBrand({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="KrishiHaat home"
      className={cn(
        "inline-flex w-fit items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Sprout className="size-5" aria-hidden="true" />
      </span>
      <span className="text-xl font-bold tracking-tight text-primary">
        KrishiHaat
      </span>
    </Link>
  );
}
