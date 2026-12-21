import { Check, ShoppingBasket, Store } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Reveal } from "@/components/home/reveal";

const BUYER_BENEFITS = [
  "Discover upcoming agricultural products",
  "Review harvest dates and availability",
  "Compare products and prices",
  "Plan purchases before harvest",
] as const;

const OPERATOR_BENEFITS = [
  "Showcase upcoming harvest batches",
  "Present crop and harvest information",
  "Reach interested buyers",
  "Manage harvest listings through the platform",
] as const;

/** E. Benefits, split into two visually distinct cards. */
export function AboutBenefits() {
  return (
    <section
      aria-labelledby="about-benefits-heading"
      className="bg-background py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Who It&apos;s For
          </p>
          <h2
            id="about-benefits-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            Benefits for Buyers and Farmers
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Two sides of the same marketplace, each with the information it
            needs to plan the season ahead.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 lg:grid-cols-2 lg:gap-8">
          {/* Buyers */}
          <Reveal delay={0}>
            <Card className="h-full gap-5 border-border bg-card p-6 shadow-sm sm:p-8">
              <CardHeader className="gap-3 p-0">
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <ShoppingBasket className="size-5" aria-hidden="true" />
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge variant="outline">For Buyers</Badge>
                </div>
                <h3 className="text-xl font-semibold">
                  Plan every purchase around the harvest
                </h3>
              </CardHeader>
              <CardContent className="p-0">
                <ul className="space-y-3.5">
                  {BUYER_BENEFITS.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground/85 sm:text-base"
                    >
                      <Check
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </Reveal>

          {/* Farmers / Operators */}
          <Reveal delay={0.12}>
            <Card className="h-full gap-5 border-primary bg-primary p-6 text-primary-foreground shadow-lg sm:p-8">
              <CardHeader className="gap-3 p-0">
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary-foreground/15">
                  <Store className="size-5" aria-hidden="true" />
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge className="border-primary-foreground/25 bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/20">
                    For Farmers / Operators
                  </Badge>
                </div>
                <h3 className="text-xl font-semibold">
                  Showcase your harvest before it&apos;s picked
                </h3>
              </CardHeader>
              <CardContent className="p-0">
                <ul className="space-y-3.5">
                  {OPERATOR_BENEFITS.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-primary-foreground/85 sm:text-base"
                    >
                      <Check
                        className="mt-0.5 size-4 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
