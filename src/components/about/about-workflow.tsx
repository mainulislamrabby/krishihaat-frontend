import { ClipboardList, PackageCheck, Search, ShoppingBasket } from "lucide-react";
import { Reveal } from "@/components/home/reveal";

const STEPS = [
  {
    icon: Search,
    title: "Discover Harvests",
    description:
      "Buyers browse upcoming harvest batches published by farmers and operators.",
  },
  {
    icon: ClipboardList,
    title: "Choose a Batch",
    description:
      "Review the crop, location, harvest date, price, and current availability.",
  },
  {
    icon: ShoppingBasket,
    title: "Pre-order",
    description:
      "Select the quantity you want and reserve it ahead of the harvest.",
  },
  {
    icon: PackageCheck,
    title: "Prepare for Harvest",
    description:
      "Follow the batch’s harvest and delivery information until it reaches you.",
  },
] as const;

/** D. Four-step workflow with numbered cards (1 → 2 → 4 columns). */
export function AboutWorkflow() {
  return (
    <section
      aria-labelledby="about-workflow-heading"
      className="border-t border-border/60 bg-muted/40 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            The Process
          </p>
          <h2
            id="about-workflow-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            How KrishiHaat Works
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            From the first browse to delivery day, four simple steps keep buyers
            and farmers working from the same information.
          </p>
        </Reveal>

        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {STEPS.map((step, index) => (
            <li key={step.title} className="h-full">
              <Reveal delay={index * 0.1} className="h-full">
                <div className="h-full rounded-2xl border border-border bg-card p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md">
                  <span className="relative inline-flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <step.icon className="size-6" aria-hidden="true" />
                    <span className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-accent-foreground">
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
