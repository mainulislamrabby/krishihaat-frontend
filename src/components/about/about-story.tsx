import Image from "next/image";
import { Target, Telescope } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Reveal } from "@/components/home/reveal";

/**
 * B. Our Story / introduction, followed by C. Mission and Vision cards.
 * The mission and vision are statements of intent — written as goals, never
 * as achieved results.
 */
export function AboutStory() {
  return (
    <>
      <section
        aria-labelledby="story-heading"
        className="bg-background py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Our Story
            </p>
            <h2
              id="story-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              Why KrishiHaat Exists
            </h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-muted-foreground">
              <p>
                The path from a farmer&apos;s field to a family&apos;s kitchen is
                often longer than it needs to be. Harvests are announced late,
                buyers learn about fresh produce only after it has reached the
                market, and farmers head into picking season without knowing who
                is actually waiting for their crop.
              </p>
              <p>
                KrishiHaat exists to shorten that distance. It is a platform
                where farmer groups and operators publish their upcoming harvest
                batches ahead of time — crop by crop, date by date — so buyers
                can discover what is growing, where it comes from, and when it
                will be ready.
              </p>
              <p>
                Pre-ordering puts that information to work. Buyers can plan
                purchases around the real harvest calendar instead of the
                supermarket shelf, while everyone sees the same details: the
                crop, the district, the expected harvest date, the price per
                kilogram, and how much of the batch is still available.
              </p>
              <p>
                Above all, KrishiHaat is built around transparency and
                accessibility — clear information, honest availability labels,
                and a straightforward experience for anyone who wants to buy
                closer to the source.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="relative aspect-4/3 overflow-hidden rounded-3xl border border-border shadow-xl ring-1 ring-foreground/5">
              <Image
                src="/images/benefits-farmers.jpg"
                alt="Ripe fruit ripening on the branch of a sunlit orchard tree"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      <section
        aria-labelledby="mission-heading"
        className="bg-background pb-16 sm:pb-20 lg:pb-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Separator className="mb-12" />

          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Our Direction
            </p>
            <h2
              id="mission-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              Mission and Vision
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Two statements of intent that guide everything this project builds
              — goals we work toward, not results we claim.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <Reveal delay={0}>
              <Card className="h-full gap-4 border-primary bg-primary p-6 text-primary-foreground shadow-lg">
                <CardHeader className="gap-3 p-0">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-primary-foreground/15">
                    <Target className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-xl font-semibold">Our Mission</h3>
                </CardHeader>
                <CardContent className="p-0 text-sm leading-relaxed text-primary-foreground/85 sm:text-base">
                  Make upcoming harvests easier to discover and help farmers and
                  buyers connect through a transparent pre-order experience.
                </CardContent>
              </Card>
            </Reveal>

            <Reveal delay={0.12}>
              <Card className="h-full gap-4 border-2 border-accent bg-card p-6 shadow-lg">
                <CardHeader className="gap-3 p-0">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-accent/25 text-accent-foreground">
                    <Telescope className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-xl font-semibold">Our Vision</h3>
                </CardHeader>
                <CardContent className="p-0 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Contribute to a more connected agricultural marketplace where
                  buyers can plan ahead and farmers can showcase their
                  harvests.
                </CardContent>
              </Card>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
