"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, LogIn, ShoppingBasket } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, ApiAuthError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { toSessionUser } from "@/lib/auth-user";
import { BD_DISTRICTS } from "@/lib/bd-districts";
import { formatPrice, type SampleBatch } from "@/lib/sample-batches";
import {
  canPreOrder,
  getAvailability,
  type AvailabilityState,
} from "./availability";

type PreOrderPanelProps = {
  batch: SampleBatch;
  /**
   * Real backend batch id (Task 14, Step 6). When present the panel
   * renders the LIVE order form (POST /api/orders → gateway redirect);
   * sample showcase batches omit it and keep the demo behaviour.
   */
  batchId?: string | null;
};

/** Sentinel so the district Select can show an empty placeholder. */
const NO_DISTRICT = "__none";

const buttonLabelFor = (state: AvailabilityState, submitting: boolean) => {
  if (submitting) return "Redirecting to payment…";
  switch (state) {
    case "sold-out":
      return "Sold Out";
    case "expired":
      return "Pre-orders Closed";
    case "not-open":
      return "Pre-order Opens Soon";
    default:
      return "Pre-order Now";
  }
};

/**
 * Pre-order panel.
 *
 * - `batchId` present → live form: read-only Name/Email from the session,
 *   Phone / Delivery District / Delivery Address / Quantity inputs, a live
 *   total (`quantityKg × pricePerKg + deliveryCharge`) and a submit that
 *   sends ONLY `{ batchId, quantityKg, buyerPhone, deliveryAddress,
 *   deliveryDistrict }` to `POST /api/orders` — identity and amount are
 *   derived server-side — then redirects to the returned `gatewayUrl`.
 * - no `batchId` → the original showcase panel (no API calls).
 */
export function PreOrderPanel({ batch, batchId }: PreOrderPanelProps) {
  const state = getAvailability(batch);
  const orderable = canPreOrder(state);
  const isLive = Boolean(batchId);

  const { data: session, isPending: sessionPending } = authClient.useSession();
  const user = toSessionUser(session?.user);

  const [quantityText, setQuantityText] = useState(String(batch.minOrderKg));
  const [noticeShown, setNoticeShown] = useState(false);
  // Field overrides: null = "no edit yet" → show the session's saved
  // value. Derived during render, so session data arriving later never
  // clobbers what the buyer already typed (and no effect-driven state).
  const [phoneEdit, setPhoneEdit] = useState<string | null>(null);
  const [districtEdit, setDistrictEdit] = useState<string | null>(null);
  const [addressEdit, setAddressEdit] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const phone = phoneEdit ?? user?.phone ?? "";
  const district = districtEdit ?? user?.district ?? "";
  const address = addressEdit ?? user?.address ?? "";

  const quantity = parseInt(quantityText, 10) || 0;
  const belowMinimum = quantity < batch.minOrderKg;
  const aboveAvailable = quantity > batch.availableKg;
  const quantityValid = quantity > 0 && !belowMinimum && !aboveAvailable;
  const estimatedTotal = quantity * batch.pricePerKg + batch.deliveryCharge;

  // Live-form field validation (mirrors the backend's zod constraints).
  const phoneValid = phone.trim().length >= 6 && phone.trim().length <= 30;
  const addressValid =
    address.trim().length >= 5 && address.trim().length <= 300;
  const districtValid =
    district !== "" && district !== NO_DISTRICT && district.length <= 80;
  const formValid = phoneValid && addressValid && districtValid;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isLive || !batchId || !orderable || submitting) return;
    if (!quantityValid || !formValid) return;

    setSubmitting(true);
    try {
      const res = await apiFetch("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          batchId,
          quantityKg: quantity,
          buyerPhone: phone.trim(),
          deliveryAddress: address.trim(),
          deliveryDistrict: district.trim(),
        }),
      });
      const payload = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        data?: { gatewayUrl?: string };
        error?: string;
      } | null;

      if (!res.ok) {
        toast.error(
          payload?.message || "Couldn't create your pre-order. Please try again.",
        );
        return;
      }
      const gatewayUrl = payload?.data?.gatewayUrl;
      if (!gatewayUrl) {
        toast.error("The payment gateway could not be reached. Please try again.");
        return;
      }
      // Hand the browser to SSLCommerz; the server already created the
      // pending/unpaid order (no inventory is deducted at this point).
      window.location.assign(gatewayUrl);
    } catch (err) {
      if (err instanceof ApiAuthError) {
        toast.error(err.message);
        return;
      }
      toast.error("Couldn't reach the KrishiHaat server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const header = (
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
  );

  const availabilityRow = (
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
  );

  const totalRow = (
    <div className="flex items-baseline justify-between gap-3 rounded-lg bg-muted/70 px-3 py-2.5">
      <span className="text-sm text-muted-foreground">
        {isLive ? "Total (incl. delivery)" : "Estimated total"}
      </span>
      <output
        htmlFor="preorder-quantity"
        aria-live="polite"
        className="text-xl font-bold text-foreground tabular-nums"
      >
        ৳{formatPrice(estimatedTotal)}
      </output>
    </div>
  );

  // ---------------------------------------------------------------------
  // Showcase mode — sample batches keep the original demo behaviour.
  // ---------------------------------------------------------------------
  if (!isLive) {
    return (
      <Card className="gap-4 shadow-lg ring-2 ring-primary/20">
        {header}
        <CardContent className="flex flex-col gap-4">
          {availabilityRow}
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

          <div id="preorder-estimated-total">{totalRow}</div>

          <Button
            type="button"
            size="lg"
            className="w-full"
            disabled={!orderable || !quantityValid}
            onClick={() => setNoticeShown(true)}
          >
            {buttonLabelFor(state, false)}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>

          {noticeShown && (
            <p role="status" className="text-center text-xs text-muted-foreground">
              This is a showcase — no order was created.
            </p>
          )}

          <p className="text-center text-xs text-muted-foreground">
            Open a live batch to place a real pre-order.
          </p>
        </CardContent>
      </Card>
    );
  }

  // ---------------------------------------------------------------------
  // Live mode — real batch: authenticated order form.
  // ---------------------------------------------------------------------
  return (
    <Card className="gap-4 shadow-lg ring-2 ring-primary/20">
      {header}
      <CardContent className="flex flex-col gap-4">
        {availabilityRow}
        <Separator />

        {sessionPending ? (
          <p
            role="status"
            className="flex items-center gap-2 rounded-lg bg-muted/70 px-3 py-2.5 text-sm text-muted-foreground"
          >
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Checking your session…
          </p>
        ) : !user ? (
          <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border px-4 py-6 text-center">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Log in with your buyer account to place this pre-order. Your
              name and email are filled in automatically.
            </p>
            <Link
              href={`/login?redirect=/batches/${batch.id}`}
              className={buttonVariants({ size: "lg" })}
            >
              <LogIn className="size-4" aria-hidden="true" />
              Log in to pre-order
            </Link>
          </div>
        ) : user.role !== "user" ? (
          <p className="rounded-lg bg-muted px-3 py-2.5 text-sm leading-relaxed text-foreground/85">
            Only buyer accounts can place pre-orders. Switch to your buyer
            account to continue.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="preorder-name" className="text-xs">
                  Name
                </Label>
                <Input
                  id="preorder-name"
                  value={user.name || user.email}
                  readOnly
                  disabled
                  aria-describedby="preorder-identity-hint"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="preorder-email" className="text-xs">
                  Email
                </Label>
                <Input
                  id="preorder-email"
                  type="email"
                  value={user.email}
                  readOnly
                  disabled
                  aria-describedby="preorder-identity-hint"
                />
              </div>
            </div>
            <p
              id="preorder-identity-hint"
              className="-mt-1 text-xs text-muted-foreground"
            >
              Taken from your account — the server derives your identity from
              your session, never from this form.
            </p>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="preorder-phone" className="text-xs">
                Phone
              </Label>
              <Input
                id="preorder-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                minLength={6}
                maxLength={30}
                value={phone}
                onChange={(event) => setPhoneEdit(event.target.value)}
                aria-invalid={phone.trim() !== "" && !phoneValid}
              />
              {phone.trim() !== "" && !phoneValid && (
                <p className="text-xs text-destructive">
                  A valid phone number is required (6–30 characters).
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="preorder-district" className="text-xs">
                Delivery District
              </Label>
              <Select
                value={district || NO_DISTRICT}
                items={{
                  [NO_DISTRICT]: "Select your district",
                  ...Object.fromEntries(
                    BD_DISTRICTS.map((value) => [value, value]),
                  ),
                }}
                onValueChange={(value) =>
                  setDistrictEdit(
                    value == null || value === NO_DISTRICT ? "" : value,
                  )
                }
              >
                <SelectTrigger id="preorder-district" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_DISTRICT}>
                    Select your district
                  </SelectItem>
                  {BD_DISTRICTS.map((value) => (
                    <SelectItem key={value} value={value}>
                      {value}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {district === "" && (
                <p className="text-xs text-muted-foreground">
                  Choose where the harvest should be delivered.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="preorder-address" className="text-xs">
                Delivery Address
              </Label>
              <Textarea
                id="preorder-address"
                required
                minLength={5}
                maxLength={300}
                rows={2}
                autoComplete="street-address"
                placeholder="House, road, area, city"
                value={address}
                onChange={(event) => setAddressEdit(event.target.value)}
                aria-invalid={address.trim() !== "" && !addressValid}
              />
              {address.trim() !== "" && !addressValid && (
                <p className="text-xs text-destructive">
                  Delivery address is required (5–300 characters).
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="preorder-quantity" className="text-xs">
                Quantity (kg)
              </Label>
              <Input
                id="preorder-quantity"
                type="number"
                inputMode="numeric"
                min={batch.minOrderKg}
                max={batch.availableKg}
                step={1}
                value={quantityText}
                disabled={!orderable}
                aria-describedby="preorder-total-hint"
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

            <div id="preorder-total-hint" className="flex flex-col gap-1.5">
              {totalRow}
              <p className="text-xs text-muted-foreground">
                {formatPrice(quantity)} kg × ৳{formatPrice(batch.pricePerKg)} +
                ৳{formatPrice(batch.deliveryCharge)} delivery charge. You pay
                securely on the SSLCommerz gateway.
              </p>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={
                !orderable || !quantityValid || !formValid || submitting
              }
            >
              {submitting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : null}
              {buttonLabelFor(state, submitting)}
              {!submitting && (
                <ArrowRight className="size-4" aria-hidden="true" />
              )}
            </Button>

            {!orderable && (
              <p
                role="status"
                className="text-center text-xs text-muted-foreground"
              >
                Pre-ordering is not possible for this batch right now.
              </p>
            )}
          </form>
        )}
      </CardContent>
    </Card>
  );
}
