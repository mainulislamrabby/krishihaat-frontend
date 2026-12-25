"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, ListFilter, RefreshCw, RotateCcw, SearchX, Sprout } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { BatchCard } from "@/components/home/batch-card";
import { Reveal } from "@/components/home/reveal";
import { type SampleBatch } from "@/lib/sample-batches";
import { fetchPublicBatches, toDisplayBatch } from "@/lib/batches";
import { cn } from "cn";
import { FilterToolbar, type SortKey } from "./filter-toolbar";

/**
 * Live harvest-batch explorer (Task 14, Step 6).
 *
 * Replaces the static showcase list with the real public backend
 * (`GET /api/batches`). The toolbar, cards, filters and sorting are the
 * existing components — only the data source and the loading/error/empty
 * states are new.
 */

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; batches: SampleBatch[] };

function sortBatches(batches: readonly SampleBatch[], sort: SortKey) {
  const list = [...batches];
  switch (sort) {
    case "earliest":
      return list.sort((a, b) => a.harvestDate.localeCompare(b.harvestDate));
    case "price-asc":
      return list.sort((a, b) => a.pricePerKg - b.pricePerKg);
    case "price-desc":
      return list.sort((a, b) => b.pricePerKg - a.pricePerKg);
    case "newest":
      return list.sort((a, b) => b.harvestDate.localeCompare(a.harvestDate));
  }
}

export function BatchesExplorer() {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState("all");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState<SortKey>("newest");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setState({ status: "loading" });
      try {
        const docs = await fetchPublicBatches();
        if (cancelled) return;
        setState({ status: "ready", batches: docs.map(toDisplayBatch) });
      } catch (err) {
        if (cancelled) return;
        setState({
          status: "error",
          message:
            err instanceof Error
              ? err.message
              : "Something went wrong while loading harvest batches.",
        });
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const batches = useMemo(
    () => (state.status === "ready" ? state.batches : []),
    [state],
  );
  const TOTAL = batches.length;

  /** Filter options derived from the loaded data (kept in sync automatically). */
  const DISTRICTS = useMemo(
    () => [...new Set(batches.map((batch) => batch.district))].sort(),
    [batches],
  );
  const CATEGORIES = useMemo(
    () => [...new Set(batches.map((batch) => batch.category))].sort(),
    [batches],
  );
  const STATUSES = useMemo(
    () => [...new Set(batches.map((batch) => batch.status))],
    [batches],
  );

  const hasActiveFilters =
    query.trim() !== "" ||
    district !== "all" ||
    category !== "all" ||
    status !== "all";

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const matching = batches.filter((batch) => {
      if (district !== "all" && batch.district !== district) return false;
      if (category !== "all" && batch.category !== category) return false;
      if (status !== "all" && batch.status !== status) return false;
      if (term === "") return true;
      return (
        batch.title.toLowerCase().includes(term) ||
        batch.crop.toLowerCase().includes(term) ||
        batch.farm.toLowerCase().includes(term)
      );
    });
    return sortBatches(matching, sort);
  }, [batches, query, district, category, status, sort]);

  const clearFilters = () => {
    setQuery("");
    setDistrict("all");
    setCategory("all");
    setStatus("all");
    setSort("newest");
  };

  const resultsLabel = hasActiveFilters
    ? `Showing ${filtered.length} of ${TOTAL} harvest batches`
    : `Showing ${TOTAL} harvest batch${TOTAL === 1 ? "" : "es"}`;

  return (
    <>
      <FilterToolbar
        query={query}
        onQueryChange={setQuery}
        district={district}
        onDistrictChange={setDistrict}
        districts={DISTRICTS}
        category={category}
        onCategoryChange={setCategory}
        categories={CATEGORIES}
        status={status}
        onStatusChange={setStatus}
        statuses={STATUSES}
        sort={sort}
        onSortChange={setSort}
        onClear={clearFilters}
      />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h2
          className="text-lg font-semibold tracking-tight text-foreground"
          aria-live="polite"
        >
          {state.status === "loading"
            ? "Loading harvest batches…"
            : state.status === "error"
              ? "Harvest batches unavailable"
              : resultsLabel}
        </h2>
        {state.status === "ready" && hasActiveFilters && (
          <Badge variant="secondary">
            <ListFilter className="size-3" aria-hidden="true" />
            Filters active
          </Badge>
        )}
      </div>

      {state.status === "loading" ? (
        <div
          className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          role="status"
          aria-label="Loading harvest batches"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-80 animate-pulse rounded-2xl border border-border bg-muted/50"
            />
          ))}
        </div>
      ) : state.status === "error" ? (
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-destructive/40 bg-card/60 px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle className="size-7" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-lg font-semibold text-foreground">
            Couldn&apos;t load harvest batches
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            {state.message}
          </p>
          <Button
            type="button"
            className="mt-6"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : TOTAL === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Sprout className="size-7" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-lg font-semibold text-foreground">
            No harvest batches published yet
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Farmers haven&apos;t published any open batches right now. Check
            back soon — new pre-orders appear here as soon as they go live.
          </p>
          <Link
            href="/"
            className={cn(buttonVariants({ variant: "outline" }), "mt-6")}
          >
            Back to home
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <SearchX className="size-7" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-lg font-semibold text-foreground">
            No harvest batches found
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            We couldn&apos;t find any batches matching your current search and
            filters. Try adjusting them, or clear everything to browse all
            upcoming harvests.
          </p>
          <Button type="button" className="mt-6" onClick={clearFilters}>
            <RotateCcw className="size-4" aria-hidden="true" />
            Clear all filters
          </Button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((batch, index) => (
              <Reveal
                key={batch.id}
                delay={(index % 3) * 0.08}
                className="h-full"
              >
                <BatchCard batch={batch} />
              </Reveal>
            ))}
          </div>

          <p className="mt-10 text-center text-xs text-muted-foreground">
            Live batches published by verified KrishiHaat farmers.
          </p>
        </>
      )}
    </>
  );
}
