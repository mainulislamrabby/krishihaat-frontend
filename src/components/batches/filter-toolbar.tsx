"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { STATUS_LABEL, type BatchStatus } from "@/lib/sample-batches";
import { cn } from "cn";

export type SortKey = "newest" | "earliest" | "price-asc" | "price-desc";

export const SORT_OPTIONS: ReadonlyArray<{ value: SortKey; label: string }> = [
  { value: "newest", label: "Newest harvest" },
  { value: "earliest", label: "Earliest harvest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

const SORT_ITEMS: Record<string, string> = Object.fromEntries(
  SORT_OPTIONS.map((option) => [option.value, option.label]),
);

const FIELD_LABEL_CLASS = "text-xs font-medium text-muted-foreground";

function Field({
  htmlFor,
  label,
  className,
  children,
}: {
  htmlFor: string;
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className={FIELD_LABEL_CLASS}>
        {label}
      </label>
      {children}
    </div>
  );
}

type FilterToolbarProps = {
  query: string;
  onQueryChange: (value: string) => void;
  district: string;
  onDistrictChange: (value: string) => void;
  districts: readonly string[];
  category: string;
  onCategoryChange: (value: string) => void;
  categories: readonly string[];
  status: string;
  onStatusChange: (value: string) => void;
  statuses: readonly BatchStatus[];
  sort: SortKey;
  onSortChange: (value: SortKey) => void;
  onClear: () => void;
};

export function FilterToolbar({
  query,
  onQueryChange,
  district,
  onDistrictChange,
  districts,
  category,
  onCategoryChange,
  categories,
  status,
  onStatusChange,
  statuses,
  sort,
  onSortChange,
  onClear,
}: FilterToolbarProps) {
  const districtItems: Record<string, string> = {
    all: "All Districts",
    ...Object.fromEntries(districts.map((value) => [value, value])),
  };
  const categoryItems: Record<string, string> = {
    all: "All Categories",
    ...Object.fromEntries(categories.map((value) => [value, value])),
  };
  const statusItems: Record<string, string> = {
    all: "All Statuses",
    ...Object.fromEntries(statuses.map((value) => [value, STATUS_LABEL[value]])),
  };

  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <SlidersHorizontal className="size-4 text-primary" aria-hidden="true" />
          Filter harvests
        </CardTitle>
        <CardAction>
          <Button type="button" variant="outline" size="sm" onClick={onClear}>
            <X className="size-3.5" aria-hidden="true" />
            Clear Filters
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <Field
          htmlFor="batch-search"
          label="Search"
          className="sm:grow sm:basis-56"
        >
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="batch-search"
              type="search"
              autoComplete="off"
              placeholder="Search crops, batches, or farmers..."
              className="h-8 pl-8"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
            />
          </div>
        </Field>

        <Field htmlFor="batch-district" label="District" className="sm:w-40">
          <Select
            value={district}
            items={districtItems}
            onValueChange={(value) => {
              if (value !== null) onDistrictChange(value);
            }}
          >
            <SelectTrigger id="batch-district" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Districts</SelectItem>
              {districts.map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field htmlFor="batch-category" label="Category" className="sm:w-40">
          <Select
            value={category}
            items={categoryItems}
            onValueChange={(value) => {
              if (value !== null) onCategoryChange(value);
            }}
          >
            <SelectTrigger id="batch-category" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field htmlFor="batch-status" label="Availability" className="sm:w-40">
          <Select
            value={status}
            items={statusItems}
            onValueChange={(value) => {
              if (value !== null) onStatusChange(value);
            }}
          >
            <SelectTrigger id="batch-status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {statuses.map((value) => (
                <SelectItem key={value} value={value}>
                  {STATUS_LABEL[value]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field htmlFor="batch-sort" label="Sort by" className="sm:w-48">
          <Select
            value={sort}
            items={SORT_ITEMS}
            onValueChange={(value) => {
              if (value !== null) onSortChange(value as SortKey);
            }}
          >
            <SelectTrigger id="batch-sort" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </CardContent>
    </Card>
  );
}
