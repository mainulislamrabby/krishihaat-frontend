"use client";

import { SAMPLE_BATCHES } from "@/lib/sample-batches";
import { BatchCard } from "./batch-card";
import { Reveal } from "./reveal";

export function BatchesSection() {
  return (
    <section
      id="batches"
      aria-labelledby="batches-heading"
      className="border-t border-border/60 bg-background py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Harvest batches
          </p>
          <h2
            id="batches-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            Fresh Harvests, Coming Soon
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Reserve seasonal produce directly from the farmers who grow it.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {SAMPLE_BATCHES.map((batch, index) => (
            <Reveal
              key={batch.id}
              delay={(index % 3) * 0.1}
              className="h-full"
            >
              <BatchCard batch={batch} />
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1}>
          <p className="mt-10 text-center text-xs text-muted-foreground">
            Sample showcase data — live batches will appear here once farmers
            publish them.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
