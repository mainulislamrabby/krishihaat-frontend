import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, MapPin, Sprout, Tag, Weight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  STATUS_LABEL,
  formatHarvestDate,
  formatPrice,
  type BatchStatus,
  type SampleBatch,
} from "@/lib/sample-batches";
import { cn } from "cn";

export const STATUS_CLASS: Record<BatchStatus, string> = {
  "pre-order-open": "bg-primary text-primary-foreground",
  "coming-soon": "bg-accent text-accent-foreground",
  "almost-filled": "bg-secondary text-secondary-foreground",
};

export function BatchCard({ batch }: { batch: SampleBatch }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-xl">
      <div className="relative aspect-4/3 w-full overflow-hidden">
        <Image
          src={batch.image}
          alt={batch.imageAlt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span
          className={cn(
            "absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide",
            STATUS_CLASS[batch.status],
          )}
        >
          {STATUS_LABEL[batch.status]}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-base font-semibold leading-snug text-foreground">
          {batch.title}
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {batch.crop} · {batch.district}
          </span>
        </p>

        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-4 text-sm">
          <div className="flex items-center gap-1.5 text-foreground/80">
            <Calendar className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <dt className="sr-only">Harvest date</dt>
            <dd>{formatHarvestDate(batch.harvestDate)}</dd>
          </div>
          <div className="flex items-center gap-1.5 text-foreground/80">
            <Weight className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <dt className="sr-only">Available quantity</dt>
            <dd>{formatPrice(batch.availableKg)} kg</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <Tag className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <dt className="sr-only">Price per kilogram</dt>
            <dd className="font-semibold text-primary">
              ৳{formatPrice(batch.pricePerKg)}
              <span className="font-normal text-muted-foreground">/kg</span>
            </dd>
          </div>
          <div className="flex items-center gap-1.5 text-foreground/80">
            <Sprout className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <dt className="sr-only">Farm</dt>
            <dd className="truncate">{batch.farm}</dd>
          </div>
        </dl>

        <div className="mt-auto pt-5">
          <Link
            href={`/batches/${batch.id}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "group/btn w-full",
            )}
          >
            View Details
            <ArrowRight
              className="ml-1 size-4 transition-transform group-hover/btn:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
