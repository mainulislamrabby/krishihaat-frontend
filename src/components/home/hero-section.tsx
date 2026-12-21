"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Leaf, ShieldCheck, Sprout } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { SAMPLE_BATCHES, formatHarvestDate } from "@/lib/sample-batches";
import { Reveal } from "./reveal";
import { cn } from "cn";

const TRUST_POINTS = [
  { icon: BadgeCheck, label: "Verified farmers" },
  { icon: ShieldCheck, label: "Secure pre-orders" },
  { icon: Leaf, label: "Fresh & seasonal" },
] as const;

const featuredBatch = SAMPLE_BATCHES[0];

export function HeroSection() {
  return (
    <section aria-labelledby="hero-heading" className="relative overflow-hidden">
      {/* Subtle sage tint behind the hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_85%_0%,rgba(132,169,140,0.3),transparent_70%)]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-12 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:px-8 lg:pb-28 lg:pt-20">
        <div>
          <Reveal onMount delay={0}>
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-foreground/80 shadow-sm">
              <Sprout className="size-3.5 text-primary" aria-hidden="true" />
              Seasonal harvest pre-orders across Bangladesh
            </p>
          </Reveal>

          <Reveal onMount delay={0.12}>
            <h1
              id="hero-heading"
              className="mt-6 text-4xl font-bold leading-[1.06] tracking-tight text-foreground sm:text-5xl lg:text-6xl"
            >
              Pre-order This Season&apos;s Harvest,{" "}
              <span className="text-primary">Straight From the Farmer</span>
            </h1>
          </Reveal>

          <Reveal onMount delay={0.24}>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Discover fresh seasonal produce directly from verified farmers.
              Reserve your harvest today at a fair price.
            </p>
          </Reveal>

          <Reveal onMount delay={0.36}>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/batches"
                className={cn(buttonVariants({ size: "lg" }), "group px-7")}
              >
                Browse Harvests
                <ArrowRight
                  className="ml-1 size-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/register"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "px-7")}
              >
                Sell Your Harvest
              </Link>
            </div>
          </Reveal>

          <Reveal onMount delay={0.48}>
            <ul className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2.5">
              {TRUST_POINTS.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex items-center gap-1.5 text-sm text-muted-foreground"
                >
                  <Icon className="size-4 text-primary" aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal onMount delay={0.3} className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border shadow-2xl ring-1 ring-foreground/5 lg:aspect-[5/4]">
            <Image
              src="/images/hero-harvest.jpg"
              alt="Farmer driving a tractor across a freshly ploughed field"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          {/* Decorative harvest detail card */}
          <div className="absolute -bottom-5 left-4 rounded-2xl border border-border bg-card px-4 py-3 shadow-lg sm:left-8">
            <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Sprout className="size-3.5 text-primary" aria-hidden="true" />
              Next harvest open for pre-order
            </p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {featuredBatch.title} ·{" "}
              {formatHarvestDate(featuredBatch.harvestDate)}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
