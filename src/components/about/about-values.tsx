import {
  Accessibility,
  BadgeCheck,
  Eye,
  Handshake,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/home/reveal";

const VALUES: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: Eye,
    title: "Transparency",
    description:
      "Crop details, prices, and availability are shown up front — no hidden fine print.",
  },
  {
    icon: BadgeCheck,
    title: "Trust",
    description:
      "Clear harvest information and honest labels help buyers decide with confidence.",
  },
  {
    icon: Accessibility,
    title: "Accessibility",
    description:
      "Straightforward navigation and readable information keep the platform open to everyone.",
  },
  {
    icon: Handshake,
    title: "Farmer-Buyer Connection",
    description:
      "A direct line between the people who grow food and the people who buy it.",
  },
];

/** F. Four core values as a responsive card grid. */
export function AboutValues() {
  return (
    <section
      aria-labelledby="about-values-heading"
      className="border-t border-border/60 bg-muted/40 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            What Guides Us
          </p>
          <h2
            id="about-values-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            Our Values
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            The principles we want every screen of KrishiHaat to reflect.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((value, index) => (
            <Reveal key={value.title} delay={index * 0.08} className="h-full">
              <div className="h-full rounded-2xl border border-border bg-card p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md">
                <span className="flex size-12 items-center justify-center rounded-xl bg-accent/20 text-accent-foreground">
                  <value.icon className="size-6" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-base font-semibold text-foreground">
                  {value.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {value.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
