import { BookOpen, PackageCheck, ShoppingBasket, Wheat } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Reveal } from "@/components/home/reveal";

const CAPABILITIES = [
  {
    icon: Wheat,
    title: "Crop and harvest information",
    description: "Crops, seasons, and expected harvest timing.",
  },
  {
    icon: PackageCheck,
    title: "Understanding harvest batches",
    description: "Batch details, availability, and status labels.",
  },
  {
    icon: ShoppingBasket,
    title: "Pre-order guidance",
    description: "Quantities, pre-order steps, and what happens next.",
  },
  {
    icon: BookOpen,
    title: "General farming and storage information",
    description: "Everyday guidance on farming practices and storage.",
  },
];

/**
 * G. Supporting information — what the connected assistant can help with.
 * It only answers questions; it cannot place or manage orders.
 */
export function AssistantCapabilities() {
  return (
    <section aria-labelledby="capabilities-heading">
      <Reveal>
        <Card className="gap-4 bg-muted/40 py-5 shadow-sm">
          <CardHeader className="gap-1.5 px-5">
            <h2
              id="capabilities-heading"
              className="text-sm font-semibold text-foreground"
            >
              Assistant capabilities
            </h2>
            <p className="text-xs leading-relaxed text-muted-foreground">
              The assistant answers questions about these topics. It
              cannot place, modify, or cancel orders for you.
            </p>
          </CardHeader>
          <CardContent className="px-5">
            <ul className="space-y-4">
              {CAPABILITIES.map(({ icon: Icon, title, description }) => (
                <li key={title} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="text-sm leading-snug font-medium text-foreground">
                      {title}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                      {description}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </Reveal>
    </section>
  );
}
