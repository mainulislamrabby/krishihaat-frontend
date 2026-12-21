import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sprout } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Reveal } from "@/components/home/reveal";
import { cn } from "cn";

/** A. About hero — eyebrow, headline, supporting copy, dual CTAs, farm image. */
export function AboutHero() {
  return (
    <section
      aria-labelledby="about-hero-heading"
      className="relative overflow-hidden"
    >
      {/* Subtle sage tint behind the hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_50%_at_15%_0%,rgba(132,169,140,0.28),transparent_70%)]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:px-8 lg:pb-24 lg:pt-16">
        <div>
          <Reveal onMount delay={0}>
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-foreground/80 shadow-sm">
              <Sprout className="size-3.5 text-primary" aria-hidden="true" />
              About KrishiHaat
            </p>
          </Reveal>

          <Reveal onMount delay={0.12}>
            <h1
              id="about-hero-heading"
              className="mt-6 text-4xl font-bold leading-[1.06] tracking-tight text-foreground sm:text-5xl"
            >
              From <span className="text-primary">Farms to Homes</span>, One
              Harvest at a Time
            </h1>
          </Reveal>

          <Reveal onMount delay={0.24}>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              KrishiHaat is a farm-to-home pre-order platform that connects the
              people who grow food with the people who buy it. Farmers and
              operators publish upcoming harvest batches; buyers discover them,
              review the details, and reserve what they need — before the crop
              even leaves the field.
            </p>
          </Reveal>

          <Reveal onMount delay={0.36}>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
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
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "px-7")}
              >
                Join KrishiHaat
              </Link>
            </div>
          </Reveal>
        </div>

        <Reveal onMount delay={0.3} className="relative">
          <div className="relative aspect-4/3 overflow-hidden rounded-3xl border border-border shadow-2xl ring-1 ring-foreground/5 lg:aspect-5/4">
            <Image
              src="/images/hero-harvest.jpg"
              alt="Farmer driving a tractor across a freshly ploughed field"
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
