import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Reveal } from "@/components/home/reveal";
import { cn } from "cn";

/** G. Closing call to action. */
export function AboutCta() {
  return (
    <section
      aria-labelledby="about-cta-heading"
      className="bg-background py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-accent px-6 py-14 text-center shadow-lg sm:px-12 lg:py-20">
            {/* Soft decorative shapes */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 -top-16 size-48 rounded-full bg-primary/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -right-12 size-56 rounded-full bg-primary/10"
            />

            <div className="relative">
              <h2
                id="about-cta-heading"
                className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl"
              >
                Be Part of a Better Farm-to-Home Connection
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-foreground/80 sm:text-lg">
                Explore upcoming harvest batches to see what is growing this
                season — or create an account to start pre-ordering. Operators
                can join to publish and manage their own harvest batches.
              </p>

              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href="/batches"
                  className={cn(buttonVariants({ size: "lg" }), "group px-7")}
                >
                  Explore Harvests
                  <ArrowRight
                    className="ml-1 size-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
                <Link
                  href="/register"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "border-foreground/40 bg-transparent px-7 text-foreground hover:bg-foreground/10 hover:text-foreground",
                  )}
                >
                  Create Account
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
