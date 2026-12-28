import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  ChevronRight,
  MapPin,
  Package,
  RefreshCw,
  ShoppingBasket,
  Tag,
  Truck,
  User,
  Weight,
  Wheat,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { BatchCard, STATUS_CLASS } from "@/components/home/batch-card";
import { Reveal } from "@/components/home/reveal";
import { PreOrderPanel } from "@/components/batches/pre-order-panel";
import {
  availabilityMessage,
  canPreOrder,
  getAvailability,
} from "@/components/batches/availability";
import {
  SAMPLE_BATCHES,
  STATUS_LABEL,
  formatHarvestDate,
  formatPrice,
  type SampleBatch,
} from "@/lib/sample-batches";
import {
  fetchPublicBatch,
  fetchPublicBatches,
  toDisplayBatch,
} from "@/lib/batches";

/** Real batch IDs are fetched uncached per request, so this segment must be
 * explicitly dynamic to avoid `app-static-to-dynamic-error` on Vercel. */
export const dynamic = "force-dynamic";

type BatchDetailPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: BatchDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const sample = SAMPLE_BATCHES.find((entry) => entry.id === id);
  let batch: SampleBatch | null = sample ?? null;
  if (!batch) {
    // Real ids are resolved at request time (dynamicParams).
    const lookup = await fetchPublicBatch(id);
    batch = lookup.outcome === "found" ? toDisplayBatch(lookup.batch) : null;
  }
  if (!batch) {
    return { title: "Harvest Batch Not Found | KrishiHaat" };
  }
  return {
    title: `${batch.title} | KrishiHaat`,
    description: `${batch.title} — pre-order ${batch.crop} from ${batch.farm} in ${batch.district} at ৳${formatPrice(batch.pricePerKg)}/kg. ${batch.description}`,
  };
}

/** Prerenders the six showcase batches as static pages. */
export async function generateStaticParams() {
  return SAMPLE_BATCHES.map((batch) => ({ id: batch.id }));
}

export default async function BatchDetailPage({
  params,
}: BatchDetailPageProps) {
  const { id } = await params;
  const sample = SAMPLE_BATCHES.find((entry) => entry.id === id);

  let batch: SampleBatch | null = sample ?? null;
  /** Backend id when this is a real (live) batch — enables the order form. */
  let liveBatchId: string | null = null;
  let related: SampleBatch[];

  if (sample) {
    // Showcase branch: static sample data, no backend call.
    batch = sample;
    related = SAMPLE_BATCHES.filter((entry) => entry.id !== sample.id)
      .sort(
        (a, b) =>
          Number(b.category === sample.category) -
          Number(a.category === sample.category),
      )
      .slice(0, 3);
  } else {
    // Live branch: real batch from the public backend.
    const lookup = await fetchPublicBatch(id);
    if (lookup.outcome === "not-found") notFound();
    if (lookup.outcome === "error") {
      return (
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-20 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="size-7" aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-xl font-semibold text-foreground">
              Couldn&apos;t load this batch
            </h1>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              {lookup.message}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href={`/batches/${id}`}
                className={buttonVariants({ variant: "outline" })}
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                Try again
              </Link>
              <Link href="/batches" className={buttonVariants()}>
                Browse all batches
              </Link>
            </div>
          </div>
        </div>
      );
    }
    batch = toDisplayBatch(lookup.batch);
    liveBatchId = lookup.batch._id;
    related = [];
    try {
      const docs = await fetchPublicBatches();
      related = docs
        .filter(
          (doc) =>
            doc._id !== lookup.batch._id &&
            doc.category === lookup.batch.category,
        )
        .map(toDisplayBatch)
        .slice(0, 3);
    } catch {
      related = [];
    }
  }

  const availability = getAvailability(batch);
  const orderable = canPreOrder(availability);
  const isSoldOut = availability === "sold-out";
  const isExpired = availability === "expired";
  const badgeLabel = isSoldOut
    ? "Sold Out"
    : isExpired
      ? "Pre-orders Closed"
      : STATUS_LABEL[batch.status];
  const badgeClass = isSoldOut
    ? "bg-foreground text-background"
    : isExpired
      ? "bg-secondary text-secondary-foreground"
      : STATUS_CLASS[batch.status];

  const availablePercent = Math.round(
    (batch.availableKg / batch.totalKg) * 100,
  );

  const infoItems = [
    { icon: Wheat, label: "Crop name", value: batch.crop },
    {
      icon: MapPin,
      label: "Harvest location",
      value: `${batch.district}, Bangladesh`,
    },
    {
      icon: Calendar,
      label: "Expected harvest date",
      value: formatHarvestDate(batch.harvestDate),
    },
    {
      icon: Package,
      label: "Total harvest quantity",
      value: `${formatPrice(batch.totalKg)} kg`,
    },
    {
      icon: Weight,
      label: "Available quantity",
      value: `${formatPrice(batch.availableKg)} kg`,
    },
    {
      icon: ShoppingBasket,
      label: "Minimum order quantity",
      value: `${batch.minOrderKg} kg`,
    },
    {
      icon: Tag,
      label: "Price per kilogram",
      value: `৳${formatPrice(batch.pricePerKg)}`,
    },
    { icon: Truck, label: "Delivery", value: batch.delivery },
  ] as const;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* A. Breadcrumb */}
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          <li>
            <Link
              href="/"
              className="transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Home
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-3.5" />
          </li>
          <li>
            <Link
              href="/batches"
              className="transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Harvest Batches
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-3.5" />
          </li>
          <li
            aria-current="page"
            className="max-w-[16ch] truncate font-medium text-foreground sm:max-w-none"
          >
            {batch.title}
          </li>
        </ol>
      </nav>

      {/* B. Image + core information */}
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
        <Reveal onMount delay={0} className="relative">
          <div className="relative aspect-4/3 overflow-hidden rounded-3xl border border-border shadow-xl ring-1 ring-foreground/5">
            <Image
              src={batch.image}
              alt={batch.imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </Reveal>

        <Reveal onMount delay={0.12}>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {batch.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge className={badgeClass}>{badgeLabel}</Badge>
            <Badge variant="outline">{batch.category}</Badge>
          </div>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-center gap-2.5 text-foreground/85">
              <dt className="sr-only">Crop name</dt>
              <dd className="flex items-center gap-2.5">
                <Wheat
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                {batch.crop}
              </dd>
            </div>
            <div className="flex items-center gap-2.5 text-foreground/85">
              <dt className="sr-only">Location</dt>
              <dd className="flex items-center gap-2.5">
                <MapPin
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                {batch.district}, Bangladesh
              </dd>
            </div>
            <div className="flex items-center gap-2.5 text-foreground/85">
              <dt className="sr-only">Expected harvest date</dt>
              <dd className="flex items-center gap-2.5">
                <Calendar
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                Harvests on {formatHarvestDate(batch.harvestDate)}
              </dd>
            </div>
            <div className="flex items-center gap-2.5 text-foreground/85">
              <dt className="sr-only">Farmer</dt>
              <dd className="flex items-center gap-2.5">
                <User
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                {batch.farmer} · {batch.farm}
              </dd>
            </div>
          </dl>

          <Separator className="my-5" />

          <p className="text-base leading-relaxed text-muted-foreground">
            {batch.description}
          </p>
        </Reveal>
      </div>

      {/* C. Harvest information */}
      <section aria-labelledby="harvest-info-heading" className="mt-10">
        <Reveal>
          <Card>
            <CardHeader>
              <h2
                id="harvest-info-heading"
                className="font-heading text-base font-semibold text-foreground"
              >
                Harvest Information
              </h2>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4">
                {infoItems.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="min-w-0">
                    <dt className="flex items-center gap-2.5 text-xs text-muted-foreground">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      {label}
                    </dt>
                    <dd className="mt-1.5 pl-10 text-sm font-medium wrap-break-word text-foreground">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        </Reveal>
      </section>

      {/* D. Availability + E. Pre-order panel */}
      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <section aria-labelledby="availability-heading">
          <Reveal>
            <Card className="gap-5">
              <CardHeader>
                <h2
                  id="availability-heading"
                  className="font-heading text-base font-semibold text-foreground"
                >
                  Availability
                </h2>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Available now
                    </p>
                    <p className="mt-1 text-3xl font-bold text-foreground tabular-nums">
                      {formatPrice(batch.availableKg)}
                      <span className="ml-1.5 text-sm font-normal text-muted-foreground">
                        kg of {formatPrice(batch.totalKg)} kg
                      </span>
                    </p>
                  </div>
                  <Badge className={badgeClass}>{badgeLabel}</Badge>
                </div>

                <div>
                  <Progress
                    value={availablePercent}
                    aria-label={`${availablePercent}% of the total harvest is still available`}
                  />
                  <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground tabular-nums">
                    <span>{availablePercent}% available</span>
                    <span>Total harvest {formatPrice(batch.totalKg)} kg</span>
                  </div>
                </div>

                <p
                  className={`rounded-lg px-3 py-2.5 text-sm leading-relaxed ${
                    orderable
                      ? "bg-primary/5 text-foreground/85"
                      : "bg-muted text-foreground/85"
                  }`}
                >
                  {availabilityMessage(availability, batch)}
                </p>
              </CardContent>
            </Card>
          </Reveal>
        </section>

        <Reveal delay={0.1}>
          <PreOrderPanel batch={batch} batchId={liveBatchId} />
        </Reveal>
      </div>

      {/* F. Farmer / operator information */}
      <section aria-labelledby="farmer-heading" className="mt-10">
        <Reveal>
          <Card>
            <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <span
                className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
                aria-hidden="true"
              >
                <User className="size-6" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-[0.15em] text-muted-foreground uppercase">
                  Farmer / Operator
                </p>
                <h2
                  id="farmer-heading"
                  className="mt-1.5 font-heading text-lg font-semibold text-foreground"
                >
                  {batch.farmer}
                </h2>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {batch.farm} · {batch.district}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-foreground/85">
                  {batch.farmerBio}
                </p>
              </div>
            </CardContent>
          </Card>
        </Reveal>
      </section>

      {/* G. Related harvest batches */}
      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="mt-12">
        <div className="border-t border-border/60 pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                Keep exploring
              </p>
              <h2
                id="related-heading"
                className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
              >
                Related Harvest Batches
              </h2>
            </div>
            <Link
              href="/batches"
              className={buttonVariants({ variant: "outline" })}
            >
              Browse all batches
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((entry, index) => (
              <Reveal key={entry.id} delay={index * 0.08} className="h-full">
                <BatchCard batch={entry} />
              </Reveal>
            ))}
          </div>
        </div>
        </section>
      )}
    </div>
  );
}
