import { Info, Sparkles, Sprout } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/home/reveal";

/**
 * A. Assistant header — welcoming intro plus an honest preview status
 * indicator (never a fake "AI online" badge).
 */
export function AssistantHeader() {
  return (
    <section
      aria-labelledby="assistant-heading"
      className="relative overflow-hidden"
    >
      {/* Subtle sage tint, consistent with the homepage / about heroes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_85%_0%,rgba(132,169,140,0.28),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-6 sm:px-6 lg:px-8 lg:pt-16">
        <Reveal onMount delay={0}>
          <span className="relative inline-flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
            <Sprout className="size-7" aria-hidden="true" />
            <span className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-accent text-accent-foreground ring-2 ring-background">
              <Sparkles className="size-3" aria-hidden="true" />
            </span>
          </span>
        </Reveal>

        <Reveal onMount delay={0.12}>
          <h1
            id="assistant-heading"
            className="mt-6 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            Your Harvest Assistant
          </h1>
        </Reveal>

        <Reveal onMount delay={0.24}>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Ask about upcoming harvest batches, pre-ordering, and the crops
            growing this season. The assistant is designed to help you explore
            harvest-related information in plain language — before it is
            connected to a real AI model.
          </p>
        </Reveal>

        <Reveal onMount delay={0.34}>
          <Badge
            variant="outline"
            className="mt-5 gap-1.5 border-accent/70 bg-accent/10 px-3 py-1.5 text-xs font-medium text-foreground/85"
          >
            <Info className="size-3.5 text-accent-foreground" aria-hidden="true" />
            Preview interface — AI integration is coming in a later stage
          </Badge>
        </Reveal>
      </div>
    </section>
  );
}
