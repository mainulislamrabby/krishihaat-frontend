"use client";

import { useState } from "react";
import { BarChart3, Info } from "lucide-react";
import { formatBdt } from "@/lib/dashboard";
import type { AdminMonthlyPoint } from "@/lib/dashboard-admin";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Metric = "orders" | "revenue";

/** Format "2026-12" as "Dec 26" in UTC (no local timezone drift). */
function formatMonthLabel(month: string): string {
  const [y, m] = month.split("-").map(Number);
  if (!y || !m) return month;
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  });
}

function formatAxisValue(value: number, metric: Metric): string {
  if (metric === "orders") return String(Math.round(value));
  if (value >= 1000) return `৳${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`;
  return `৳${Math.round(value)}`;
}

export function AdminAnalyticsChartSkeleton() {
  return (
    <Card className="border-border/80 shadow-sm">
      <CardHeader>
        <div className="space-y-2">
          <div className="h-5 w-44 animate-pulse rounded bg-muted" />
          <div className="h-3 w-80 max-w-full animate-pulse rounded bg-muted" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="h-[260px] w-full animate-pulse rounded-xl bg-muted/50" />
        <div className="flex gap-4">
          <div className="h-4 w-32 animate-pulse rounded bg-muted" />
          <div className="h-4 w-40 animate-pulse rounded bg-muted" />
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Assignment-required admin analytics chart: one MongoDB aggregation showing
 * real monthly orders and VALID payment revenue (BDT). No chart dependency is
 * added — rendered as a responsive, accessible SVG bar chart using the
 * project's existing design tokens.
 */
export function AdminAnalyticsChart({ monthly }: { monthly: AdminMonthlyPoint[] }) {
  const [metric, setMetric] = useState<Metric>("revenue");
  const [activeMonth, setActiveMonth] = useState<string | null>(null);

  const points = monthly ?? [];
  const hasData = points.some(
    (p) => p.orders > 0 || p.validRevenueBdt > 0,
  );
  const selected =
    points.find((p) => p.month === activeMonth) ??
    points[points.length - 1] ??
    null;

  const width = 720;
  const height = 260;
  const padLeft = 56;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 44;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;
  const values = points.map((p) =>
    metric === "orders" ? p.orders : p.validRevenueBdt,
  );
  const rawMax = Math.max(0, ...values);
  const maxValue = rawMax <= 0 ? 1 : rawMax * 1.15;
  const slot = points.length > 0 ? plotWidth / points.length : plotWidth;
  const barWidth = Math.max(8, Math.min(40, slot * 0.58));
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const labelStep = points.length > 14 ? 2 : 1;

  return (
    <Card className="border-border/80 shadow-sm">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <CardTitle className="flex items-center gap-2 text-base">
            <BarChart3 className="size-4 text-primary" aria-hidden="true" />
            Monthly platform activity
          </CardTitle>
          <CardDescription>
            Aggregated from real orders and validated payments (UTC). Revenue
            includes VALID payments only.
          </CardDescription>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Chart metric">
          <Button
            type="button"
            size="sm"
            variant={metric === "revenue" ? "default" : "outline"}
            onClick={() => setMetric("revenue")}
            aria-pressed={metric === "revenue"}
          >
            Valid revenue (BDT)
          </Button>
          <Button
            type="button"
            size="sm"
            variant={metric === "orders" ? "default" : "outline"}
            onClick={() => setMetric("orders")}
            aria-pressed={metric === "orders"}
          >
            Orders
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {!hasData ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-muted/30 px-6 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <BarChart3 className="size-6" aria-hidden="true" />
            </span>
            <div>
              <p className="font-medium text-foreground">No activity to chart yet</p>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                Monthly orders and validated payment revenue will appear here as
                real platform activity is recorded.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-xl border border-border/70 bg-background p-3 sm:p-4">
              <svg
                viewBox={`0 0 ${width} ${height}`}
                className="h-60 w-full min-w-[520px]"
                role="img"
                aria-label={`Monthly ${
                  metric === "revenue" ? "valid payment revenue in BDT" : "order count"
                } chart`}
              >
                {ticks.map((ratio) => {
                  const y = padTop + plotHeight * (1 - ratio);
                  const tickValue = maxValue * ratio;
                  return (
                    <g key={ratio}>
                      <line
                        x1={padLeft}
                        x2={width - padRight}
                        y1={y}
                        y2={y}
                        className="stroke-border"
                        strokeWidth={1}
                      />
                      <text
                        x={padLeft - 8}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-muted-foreground text-[11px]"
                      >
                        {formatAxisValue(tickValue, metric)}
                      </text>
                    </g>
                  );
                })}

                {points.map((point, index) => {
                  const value =
                    metric === "orders" ? point.orders : point.validRevenueBdt;
                  const barHeight =
                    maxValue > 0 ? (value / maxValue) * plotHeight : 0;
                  const x = padLeft + index * slot + (slot - barWidth) / 2;
                  const y = padTop + plotHeight - barHeight;
                  const isActive = selected?.month === point.month;
                  const label =
                    `${formatMonthLabel(point.month)}: ` +
                    `${point.orders} order${point.orders === 1 ? "" : "s"}, ` +
                    `${formatBdt(point.validRevenueBdt)} valid revenue`;
                  return (
                    <g
                      key={point.month}
                      tabIndex={0}
                      role="button"
                      aria-label={label}
                      onMouseEnter={() => setActiveMonth(point.month)}
                      onFocus={() => setActiveMonth(point.month)}
                      onMouseLeave={() => setActiveMonth(null)}
                      onBlur={() => setActiveMonth(null)}
                      className="cursor-pointer outline-none"
                    >
                      <title>{label}</title>
                      <rect
                        x={padLeft + index * slot}
                        y={padTop}
                        width={slot}
                        height={plotHeight}
                        fill="transparent"
                      />
                      <rect
                        x={x}
                        y={value > 0 ? y : padTop + plotHeight - 2}
                        width={barWidth}
                        height={value > 0 ? Math.max(2, barHeight) : 2}
                        rx={4}
                        className={cn(
                          "transition-opacity",
                          metric === "revenue"
                            ? "fill-primary"
                            : "fill-emerald-600 dark:fill-emerald-400",
                          isActive ? "opacity-100" : "opacity-80 hover:opacity-100",
                        )}
                      />
                      {index % labelStep === 0 ? (
                        <text
                          x={padLeft + index * slot + slot / 2}
                          y={height - padBottom + 20}
                          textAnchor="middle"
                          className={cn(
                            "text-[11px]",
                            isActive
                              ? "fill-foreground font-medium"
                              : "fill-muted-foreground",
                          )}
                        >
                          {formatMonthLabel(point.month)}
                        </text>
                      ) : null}
                    </g>
                  );
                })}
              </svg>
            </div>

            {selected ? (
              <div
                className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-border/70 bg-muted/40 px-4 py-3 text-sm"
                aria-live="polite"
              >
                <span className="font-semibold text-foreground">
                  {formatMonthLabel(selected.month)}
                </span>
                <span className="text-muted-foreground">
                  Orders:{" "}
                  <span className="font-medium text-foreground">
                    {selected.orders}
                  </span>
                </span>
                <span className="text-muted-foreground">
                  Valid revenue:{" "}
                  <span className="font-medium text-foreground">
                    {formatBdt(selected.validRevenueBdt)}
                  </span>
                </span>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-2">
                <span className="size-3 rounded-sm bg-primary" aria-hidden="true" />
                Valid revenue (BDT)
              </span>
              <span className="flex items-center gap-2">
                <span
                  className="size-3 rounded-sm bg-emerald-600 dark:bg-emerald-400"
                  aria-hidden="true"
                />
                Orders (count)
              </span>
              <span className="flex items-center gap-1.5">
                <Info className="size-3.5" aria-hidden="true" />
                Hover or focus a bar for monthly details.
              </span>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
