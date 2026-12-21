"use client";

import { CreditCard, Search, ShoppingBasket, Truck } from "lucide-react";
import { Reveal } from "./reveal";

const STEPS = [
  {
    icon: Search,
    title: "Choose a Harvest",
    description: "Explore upcoming harvests from farmers.",
  },
  {
    icon: ShoppingBasket,
    title: "Pre-order in kg",
    description: "Reserve the quantity you need before harvest.",
  },
  {
    icon: CreditCard,
    title: "Pay Securely",
    description: "Complete your payment securely online.",
  },
  {
    icon: Truck,
    title: "Get It Delivered",
    description: "Receive fresh produce after harvesting.",
  },
] as const;

export function HowItWorksSection() {
  return (
    <section
      aria-labelledby="how-heading"
      className="border-t border-border/60 bg-muted/40 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Simple by design
          </p>
          <h2
            id="how-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            How KrishiHaat Works
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Four steps from browsing the season&apos;s harvest to opening it at
            your door.
          </p>
        </Reveal>

        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {STEPS.map((step, index) => (
            <li key={step.title} className="h-full">
              <Reveal delay={index * 0.1} className="h-full">
                <div className="h-full rounded-2xl border border-border bg-card p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md">
                  <span className="relative inline-flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <step.icon className="size-6" aria-hidden="true" />
                    <span className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                      {index + 1}
                    </span>
                  </span>
                  <h3 className="mt-5 text-base font-semibold text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
