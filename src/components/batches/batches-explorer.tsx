"use client";

import { useMemo, useState } from "react";
import { ListFilter, RotateCcw, SearchX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BatchCard } from "@/components/home/batch-card";
import { Reveal } from "@/components/home/reveal";
import {
  SAMPLE_BATCHES,
  type BatchStatus,
  type SampleBatch,
} from "@/lib/sample-batches";
import { FilterToolbar, type SortKey } from "./filter-toolbar";

const TOTAL = SAMPLE_BATCHES.length;

/** Filter options derived from the sample data (kept in sync automatically). */
const DISTRICTS = [...new Set(SAMPLE_BATCHES.map((batch) => batch.district))].sort();
const CATEGORIES = [...new Set(SAMPLE_BATCHES.map((batch) => batch.category))].sort();
const STATUSES: BatchStatus[] = [
  ...new Set(SAMPLE_BATCHES.map((batch) => batch.status)),
];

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
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState("all");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState<SortKey>("newest");

  const hasActiveFilters =
    query.trim() !== "" ||
    district !== "all" ||
    category !== "all" ||
    status !== "all";

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const matching = SAMPLE_BATCHES.filter((batch) => {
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
  }, [query, district, category, status, sort]);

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
          {resultsLabel}
        </h2>
        {hasActiveFilters && (
          <Badge variant="secondary">
            <ListFilter className="size-3" aria-hidden="true" />
            Filters active
          </Badge>
        )}
      </div>

      {filtered.length === 0 ? (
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
            Sample showcase data — live batches will appear here once farmers
            publish them.
          </p>
        </>
      )}
    </>
  );
}
