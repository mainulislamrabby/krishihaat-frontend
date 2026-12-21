"use client";

import { useState } from "react";
import { ArrowRight, ShoppingBasket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { formatPrice, type SampleBatch } from "@/lib/sample-batches";
import {
  canPreOrder,
  getAvailability,
} from "./availability";

type PreOrderPanelProps = {
  batch: SampleBatch;
};

/**
 * Interactive pre-order demonstration panel.
 *
 * Local UI state only — no orders, payments, or API calls are made.
 */
export function PreOrderPanel({ batch }: PreOrderPanelProps) {
  const state = getAvailability(batch);
  const orderable = canPreOrder(state);

  const [quantityText, setQuantityText] = useState(String(batch.minOrderKg));
  const [noticeShown, setNoticeShown] = useState(false);

  const quantity = parseInt(quantityText, 10) || 0;
  const belowMinimum = quantity < batch.minOrderKg;
  const aboveAvailable = quantity > batch.availableKg;
  const quantityValid = quantity > 0 && !belowMinimum && !aboveAvailable;
  const estimatedTotal = quantity * batch.pricePerKg;

  const buttonLabel = state === "sold-out"
    ? "Sold Out"
    : state === "not-open"
      ? "Pre-order Opens Soon"
      : "Pre-order Now";

  return (
    <Card className="gap-4 shadow-lg ring-2 ring-primary/20">
      <CardHeader>
        <h2 className="flex flex-wrap items-center justify-between gap-2 font-heading text-base font-semibold">
          <span className="flex items-center gap-2">
            <ShoppingBasket className="size-4 text-primary" aria-hidden="true" />
            Pre-order
          </span>
          <span className="text-xl font-bold text-primary tabular-nums">
            ৳{formatPrice(batch.pricePerKg)}
            <span className="text-sm font-normal text-muted-foreground">/kg</span>
          </span>
        </h2>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span>
            Available:{" "}
            <span className="font-medium text-foreground tabular-nums">
              {formatPrice(batch.availableKg)} kg
            </span>
          </span>
          <span>
            Min order:{" "}
            <span className="font-medium text-foreground tabular-nums">
              {batch.minOrderKg} kg
            </span>
          </span>
        </div>

        <Separator />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="preorder-quantity"
            className="text-xs font-medium text-muted-foreground"
          >
            Quantity (kg)
          </label>
          <Input
            id="preorder-quantity"
            type="number"
            inputMode="numeric"
            min={batch.minOrderKg}
            max={batch.availableKg}
            step={1}
            value={quantityText}
            disabled={!orderable}
            aria-describedby="preorder-estimated-total"
            onChange={(event) => setQuantityText(event.target.value)}
          />
          {orderable && belowMinimum && (
            <p className="text-xs text-muted-foreground">
              Minimum order is {batch.minOrderKg} kg.
            </p>
          )}
          {orderable && aboveAvailable && (
            <p className="text-xs text-muted-foreground">
              Only {formatPrice(batch.availableKg)} kg is available.
            </p>
          )}
        </div>

        <div className="flex items-baseline justify-between gap-3 rounded-lg bg-muted/70 px-3 py-2.5">
          <span className="text-sm text-muted-foreground">
            Estimated total
          </span>
          <output
            htmlFor="preorder-quantity"
            aria-live="polite"
            className="text-xl font-bold text-foreground tabular-nums"
          >
            ৳{formatPrice(estimatedTotal)}
          </output>
        </div>

        <Button
          type="button"
          size="lg"
          className="w-full"
          disabled={!orderable || !quantityValid}
          onClick={() => setNoticeShown(true)}
        >
          {buttonLabel}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>

        {noticeShown && (
          <p role="status" className="text-center text-xs text-muted-foreground">
            This is a showcase — no order was created.
          </p>
        )}

        <p className="text-center text-xs text-muted-foreground">
          Orders and payment will be connected in a later task.
        </p>
      </CardContent>
    </Card>
  );
}
