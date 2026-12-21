"use client";

import Image from "next/image";
import { Handshake, Leaf, Scale } from "lucide-react";
import { Reveal } from "./reveal";

const BENEFITS = [
  {
    icon: Handshake,
    title: "Direct From Farmers",
    description: "Reduce unnecessary middlemen.",
  },
  {
    icon: Scale,
    title: "Fair & Transparent Pricing",
    description: "Know what you pay for.",
  },
  {
    icon: Leaf,
    title: "Fresh Seasonal Produce",
    description: "Reserve before the harvest.",
  },
] as const;

export function BenefitsSection() {
  return (
    <section
      aria-labelledby="benefits-heading"
      className="bg-primary text-primary-foreground"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-24">
        <Reveal className="order-2 lg:order-1">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-primary-foreground/15 shadow-2xl">
            <Image
              src="/images/benefits-farmers.jpg"
              alt="Ripe fruit ripening on the branch of a sunlit orchard tree"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </Reveal>

        <div className="order-1 lg:order-2">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground/70">
              Why KrishiHaat
            </p>
            <h2
              id="benefits-heading"
              className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl"
            >
              Good for Farmers. Better for Your Home.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-primary-foreground/75">
              A shorter supply chain means fresher food for buyers and fairer
              earnings for the people who grow it.
            </p>

            <ul className="mt-9 space-y-7">
              {BENEFITS.map((benefit) => (
                <li key={benefit.title} className="flex items-start gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-foreground">
                    <benefit.icon className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-semibold">{benefit.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-primary-foreground/75">
                      {benefit.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
