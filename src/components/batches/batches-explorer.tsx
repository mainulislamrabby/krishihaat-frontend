"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ListFilter,
  RefreshCw,
  RotateCcw,
  SearchX,
  Sprout,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { BatchCard } from "@/components/home/batch-card";
import { Reveal } from "@/components/home/reveal";
import { STATUS_LABEL, type BatchStatus, type SampleBatch } from "@/lib/sample-batches";
import {
  fetchBatchOptions,
  fetchBatchesPage,
  toDisplayBatch,
  type BatchListParams,
  type BatchSortKey,
} from "@/lib/batches";
import { cn } from "cn";
import { FilterToolbar } from "./filter-toolbar";

/**
 * Live harvest-batch explorer (Challenges 1 & 3: server-side search/filter/
 * sort/pagination).
 *
 * Search, category, district, sort and page criteria live in the URL and are
 * sent to GET /api/batches as query parameters. The backend performs matching,
 * ordering and pagination in MongoDB; the UI renders only the returned page.
 * GET /api/batches/options supplies stable dropdown options and the published
 * batch count so active filters never remove their own choices.
 */

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "ready";
      batches: SampleBatch[];
      total: number;
      page: number;
      totalPages: number;
    };

type OptionsState = {
  districts: string[];
  categories: string[];
  statuses: BatchStatus[];
  totalPublished: number | null;
};

type Criteria = {
  search: string;
  category: string;
  district: string;
  status: string;
  sort: BatchSortKey;
  page: number;
};

const DEFAULT_SORT: BatchSortKey = "newest";
const SEARCH_DEBOUNCE_MS = 300;

const EMPTY_OPTIONS: OptionsState = {
  districts: [],
  categories: [],
  statuses: [],
  totalPublished: null,
};

function isBatchSortKey(value: string | null): value is BatchSortKey {
  return (
    value === "newest" ||
    value === "earliest" ||
    value === "price-asc" ||
    value === "price-desc"
  );
}

/** Parse URL search params into sanitized UI criteria. */
function readCriteria(params: URLSearchParams): Criteria {
  const rawPage = Number(params.get("page"));
  return {
    search: (params.get("search") ?? "").trim(),
    category: params.get("category") ?? "all",
    district: params.get("district") ?? "all",
    status: params.get("status") ?? "all",
    sort: isBatchSortKey(params.get("sort")) ? (params.get("sort") as BatchSortKey) : DEFAULT_SORT,
    page: Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1,
  };
}

/** Only server-supported criteria (including page) are sent to the backend. */
function toApiParams(criteria: Criteria): BatchListParams {
  return {
    ...(criteria.search ? { search: criteria.search } : {}),
    ...(criteria.category !== "all" ? { category: criteria.category } : {}),
    ...(criteria.district !== "all" ? { district: criteria.district } : {}),
    sort: criteria.sort,
    page: criteria.page,
  };
}

export function BatchesExplorer() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const canonicalQuery = searchParams.toString();
  const criteria = useMemo(
    () => readCriteria(new URLSearchParams(canonicalQuery)),
    [canonicalQuery],
  );

  const [result, setResult] = useState<{ key: string; state: LoadState }>({
    key: "",
    state: { status: "loading" },
  });
  const [options, setOptions] = useState<OptionsState>(EMPTY_OPTIONS);
  const [reloadKey, setReloadKey] = useState(0);
  // Local typing draft is tied to the URL value it was typed against, so
  // Back/Forward navigation automatically supersedes it without an effect.
  const [draftSearch, setDraftSearch] = useState<{
    urlSearch: string;
    value: string;
  } | null>(null);
  const searchInput =
    draftSearch && draftSearch.urlSearch === criteria.search
      ? draftSearch.value
      : criteria.search;

  const fetchKey = `${canonicalQuery}|${reloadKey}`;
  const state: LoadState = useMemo(
    () => (result.key === fetchKey ? result.state : { status: "loading" }),
    [result, fetchKey],
  );

  const updateParams = useCallback(
    (
      patch: Partial<
        Record<
          "search" | "category" | "district" | "status" | "sort" | "page",
          string
        >
      >,
    ) => {
      const next = new URLSearchParams(canonicalQuery);
      // Any search/filter/sort change resets pagination to page 1.
      const isCriteriaChange = ["search", "category", "district", "status", "sort"].some(
        (key) => key in patch,
      );
      if (isCriteriaChange && !("page" in patch)) {
        next.delete("page");
      }
      for (const [key, value] of Object.entries(patch)) {
        const trimmed = value?.trim() ?? "";
        if (
          !trimmed ||
          trimmed === "all" ||
          (key === "sort" && trimmed === DEFAULT_SORT) ||
          (key === "page" && trimmed === "1")
        ) {
          next.delete(key);
        } else {
          next.set(key, trimmed);
        }
      }
      const qs = next.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [canonicalQuery, pathname, router],
  );

  // Debounce typing so URLs and backend requests stay bounded.
  useEffect(() => {
    if (searchInput === criteria.search) return;
    const timer = setTimeout(() => {
      updateParams({ search: searchInput });
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchInput, criteria.search, updateParams]);

  const apiParams = useMemo(() => toApiParams(criteria), [criteria]);

  // Server-fetched results for the active URL criteria.
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    fetchBatchesPage(apiParams, controller.signal)
      .then((page) => {
        if (cancelled) return;
        setResult({
          key: fetchKey,
          state: {
            status: "ready",
            batches: page.batches.map(toDisplayBatch),
            total: page.total,
            page: page.page,
            totalPages: page.totalPages,
          },
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setResult({
          key: fetchKey,
          state: {
            status: "error",
            message:
              err instanceof Error
                ? err.message
                : "Something went wrong while loading harvest batches.",
          },
        });
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [apiParams, fetchKey]);

  // Open-only metadata keeps filter dropdown options complete and stable.
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    fetchBatchOptions(controller.signal)
      .then((meta) => {
        if (cancelled) return;
        setOptions({
          districts: meta.districts,
          categories: meta.categories,
          statuses: ["pre-order-open"],
          totalPublished: meta.totalPublished,
        });
      })
      .catch(() => {
        // Keep existing options if the options request fails; results show retry.
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [reloadKey]);

  const results = useMemo(() => {
    if (state.status !== "ready") return [];
    return criteria.status === "all"
      ? state.batches
      : state.batches.filter((batch) => batch.status === criteria.status);
  }, [state, criteria.status]);

  // Include the currently selected value so Select never shows a blank label.
  const districts = useMemo(
    () =>
      [
        ...new Set([
          ...options.districts,
          ...(criteria.district !== "all" ? [criteria.district] : []),
        ]),
      ].sort(),
    [options.districts, criteria.district],
  );
  const categories = useMemo(
    () =>
      [
        ...new Set([
          ...options.categories,
          ...(criteria.category !== "all" ? [criteria.category] : []),
        ]),
      ].sort(),
    [options.categories, criteria.category],
  );
  const statuses = useMemo(
    () =>
      [
        ...new Set([
          ...options.statuses,
          ...(criteria.status !== "all"
            ? [criteria.status as BatchStatus]
            : []),
        ]),
      ].filter((s): s is BatchStatus => s in STATUS_LABEL),
    [options.statuses, criteria.status],
  );

  const hasActiveFilters =
    criteria.search !== "" ||
    criteria.district !== "all" ||
    criteria.category !== "all" ||
    criteria.status !== "all";

  const clearFilters = () => {
    setDraftSearch(null);
    updateParams({
      search: "",
      district: "",
      category: "",
      status: "",
      sort: "",
    });
  };

  const serverTotal = state.status === "ready" ? state.total : 0;
  const serverTotalPages = state.status === "ready" ? state.totalPages : 1;
  const resultsLabel = `Showing ${results.length} of ${serverTotal} harvest batch${serverTotal === 1 ? "" : "es"}`;

  return (
    <>
      <FilterToolbar
        query={searchInput}
        onQueryChange={(value) =>
          setDraftSearch({ urlSearch: criteria.search, value })
        }
        district={criteria.district}
        onDistrictChange={(value) => updateParams({ district: value })}
        districts={districts}
        category={criteria.category}
        onCategoryChange={(value) => updateParams({ category: value })}
        categories={categories}
        status={criteria.status}
        onStatusChange={(value) => updateParams({ status: value })}
        statuses={statuses}
        sort={criteria.sort}
        onSortChange={(value) => updateParams({ sort: value })}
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
      ) : results.length === 0 && options.totalPublished === 0 ? (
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
      ) : results.length === 0 ? (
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
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {criteria.page > 1 && (
              <Button
                type="button"
                variant="outline"
                onClick={() => updateParams({ page: "" })}
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                Back to page 1
              </Button>
            )}
            <Button type="button" onClick={clearFilters}>
              <RotateCcw className="size-4" aria-hidden="true" />
              Clear all filters
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((batch, index) => (
              <Reveal
                key={batch.id}
                delay={(index % 3) * 0.08}
                className="h-full"
              >
                <BatchCard batch={batch} />
              </Reveal>
            ))}
          </div>

          {serverTotalPages > 1 && (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                Showing {results.length} of {serverTotal} harvest batch
                {serverTotal === 1 ? "" : "es"} · Page {criteria.page} of{" "}
                {serverTotalPages}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={criteria.page <= 1}
                  onClick={() =>
                    updateParams({ page: String(criteria.page - 1) })
                  }
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={criteria.page >= serverTotalPages}
                  onClick={() =>
                    updateParams({ page: String(criteria.page + 1) })
                  }
                >
                  Next
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}

          <p className="mt-10 text-center text-xs text-muted-foreground">
            Live batches published by verified KrishiHaat farmers.
          </p>
        </>
      )}
    </>
  );
}
