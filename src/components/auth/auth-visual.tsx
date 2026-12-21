import Image from "next/image";
import { Sprout, Truck, Wheat, type LucideIcon } from "lucide-react";
import { cn } from "cn";

type AuthVisualProps = {
  imageSrc: string;
  imageAlt: string;
  /** Headline rendered over the photo. */
  tagline: string;
  className?: string;
};

const HIGHLIGHTS: { icon: LucideIcon; text: string }[] = [
  { icon: Wheat, text: "Pre-order fresh harvests before they reach the market." },
  { icon: Sprout, text: "Fair prices for farmers, less food wasted." },
  { icon: Truck, text: "Straight from the farm to your doorstep." },
];

/**
 * Brand panel shown beside the auth forms: local harvest photography under a
 * forest-green gradient (keeps cream text high-contrast on any photo), with a
 * short tagline and — on desktop — three brand highlights.
 */
export function AuthVisual({
  imageSrc,
  imageAlt,
  tagline,
  className,
}: AuthVisualProps) {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Image
        src={imageSrc}
        alt={imageAlt}
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 50vw"
        className="object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-br from-primary/95 via-primary/85 to-primary/75"
      />
      <div className="relative flex min-h-44 flex-col justify-between gap-6 p-6 sm:min-h-56 sm:p-8 lg:min-h-140 lg:p-10">
        <p className="max-w-md text-lg leading-snug font-semibold text-primary-foreground sm:text-xl lg:text-2xl">
          {tagline}
        </p>
        <ul className="hidden flex-col gap-3.5 lg:flex">
          {HIGHLIGHTS.map(({ icon: Icon, text }) => (
            <li
              key={text}
              className="flex items-center gap-3 text-sm text-primary-foreground/90"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
