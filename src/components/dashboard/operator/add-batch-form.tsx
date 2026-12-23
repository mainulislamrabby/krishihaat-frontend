"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CalendarDays, Loader2, MapPin, PackagePlus, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, ApiAuthError, publicFetch } from "@/lib/api";
import { BD_DISTRICTS } from "@/lib/bd-districts";
import type { CropRecord } from "@/lib/dashboard-operator";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import Link from "next/link";

type FormState = {
  cropId: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: string;
  pricePerKg: string;
  minOrderKg: string;
  deliveryCharge: string;
};

const initial: FormState = {
  cropId: "",
  title: "",
  description: "",
  image: "",
  district: "",
  harvestDate: "",
  totalKg: "",
  pricePerKg: "",
  minOrderKg: "1",
  deliveryCharge: "0",
};

function todayYmd(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function toPositiveNumber(value: string): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : NaN;
}

export function AddBatchForm({
  isVerified,
  operatorName,
  operatorEmail,
  farmName,
}: {
  isVerified: boolean;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(initial);
  const [crops, setCrops] = useState<CropRecord[]>([]);
  const [cropsLoading, setCropsLoading] = useState(true);
  const [cropsError, setCropsError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const minHarvestDate = useMemo(() => {
    // future date only (strictly after today) - set min to tomorrow for UX, backend also enforces
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadCrops() {
      setCropsLoading(true);
      setCropsError(null);
      try {
        const res = await publicFetch("/api/crops", { cache: "no-store" });
        const payload = (await res.json().catch(() => null)) as { crops?: CropRecord[]; message?: string } | null;
        if (!res.ok) throw new Error(payload?.message || "Couldn't load crops.");
        const list = Array.isArray(payload?.crops) ? payload!.crops! : [];
        // Public endpoint already returns active crops only; keep defensive filter.
        const active = list.filter((c) => c && c.isActive !== false && typeof c._id === "string");
        if (!cancelled) setCrops(active);
      } catch (err) {
        if (!cancelled) setCropsError(err instanceof Error ? err.message : "Couldn't load crops.");
      } finally {
        if (!cancelled) setCropsLoading(false);
      }
    }
    loadCrops();
    return () => { cancelled = true; };
  }, []);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function validate(): Record<string, string> {
    const errors: Record<string, string> = {};
    if (!form.cropId) errors.cropId = "Select an active crop.";
    if (!form.title.trim()) errors.title = "Title is required.";
    if (!form.description.trim()) errors.description = "Description is required.";
    if (!form.image.trim()) errors.image = "Image URL is required.";
    else {
      try { new URL(form.image.trim()); } catch { errors.image = "Enter a valid image URL (https://...)."; }
    }
    if (!form.district) errors.district = "Select a district.";

    if (!form.harvestDate) errors.harvestDate = "Harvest date is required.";
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(form.harvestDate)) errors.harvestDate = "Use yyyy-mm-dd format.";
    else if (form.harvestDate <= todayYmd()) errors.harvestDate = "Harvest date must be a future date.";

    const totalKg = toPositiveNumber(form.totalKg);
    const pricePerKg = toPositiveNumber(form.pricePerKg);
    const minOrderKg = toPositiveNumber(form.minOrderKg);
    const deliveryCharge = toPositiveNumber(form.deliveryCharge);

    if (!Number.isFinite(totalKg) || totalKg <= 0) errors.totalKg = "Total kg must be a positive number.";
    if (!Number.isFinite(pricePerKg) || pricePerKg <= 0) errors.pricePerKg = "Price per kg must be a positive number.";
    if (!Number.isFinite(minOrderKg) || minOrderKg <= 0) errors.minOrderKg = "Minimum order must be a positive number.";
    if (!Number.isFinite(deliveryCharge) || deliveryCharge < 0) errors.deliveryCharge = "Delivery charge cannot be negative.";
    if (Number.isFinite(totalKg) && Number.isFinite(minOrderKg) && minOrderKg > totalKg) {
      errors.minOrderKg = "Minimum order cannot exceed total capacity.";
    }
    if (!farmName.trim()) errors.farmName = "Your farm name is missing from your profile. Update your profile before creating batches.";
    return errors;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isVerified) {
      toast.error("Your account must be verified by an admin before creating batches.");
      return;
    }
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/api/batches", {
        method: "POST",
        body: JSON.stringify({
          cropId: form.cropId,
          title: form.title.trim(),
          description: form.description.trim(),
          image: form.image.trim(),
          district: form.district,
          harvestDate: form.harvestDate,
          totalKg: Number(form.totalKg),
          pricePerKg: Number(form.pricePerKg),
          minOrderKg: Number(form.minOrderKg),
          deliveryCharge: Number(form.deliveryCharge),
        }),
      });
      const payload = (await res.json().catch(() => null)) as { message?: string; batch?: { _id?: string } } | null;
      if (!res.ok) {
        throw new Error(payload?.message || "Couldn't create the batch.");
      }
      toast.success("Batch published successfully.");
      router.push("/dashboard/operator/my-batches");
      router.refresh();
    } catch (err) {
      if (err instanceof ApiAuthError) {
        toast.error(err.message || "Your session expired. Please log in again.");
        return;
      }
      toast.error(err instanceof Error ? err.message : "Couldn't create the batch.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!isVerified) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Add Batch</h1>
          <p className="mt-1 text-sm text-muted-foreground">Publish a harvest batch for buyers to pre-order.</p>
        </div>
        <Card className="border-amber-200 bg-amber-50/70 shadow-sm dark:border-amber-900/50 dark:bg-amber-950/20">
          <CardContent className="flex flex-col gap-3 py-6 sm:flex-row sm:items-start">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
              <ShieldAlert className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-foreground">Verification required before publishing</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Your account is waiting for admin verification. You can create batches after you are verified.
              </p>
              <div className="mt-4">
                <Link href="/dashboard/operator" className={cn(buttonVariants({ variant: "outline" }))}>Back to overview</Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Add Batch</h1>
        <p className="mt-1 text-sm text-muted-foreground">Publish a new harvest batch. It will be created as <span className="font-medium text-foreground">open</span> with full available inventory.</p>
      </div>

      <form onSubmit={onSubmit} className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Card className="border-border/80 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Batch details</CardTitle>
              <CardDescription>Buyers will see this information on the harvest listing.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="cropId">Crop <span className="text-destructive">*</span></Label>
                <Select value={form.cropId} onValueChange={(v) => set("cropId", v ?? "")} disabled={cropsLoading || submitting}>
                  <SelectTrigger id="cropId" className="w-full" aria-invalid={!!fieldErrors.cropId}>
                    <SelectValue placeholder={cropsLoading ? "Loading active crops..." : "Select an active crop"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Active crops</SelectLabel>
                      {crops.map((crop) => (
                        <SelectItem key={crop._id} value={crop._id}>{crop.name}{crop.category ? ` (${crop.category})` : ""}</SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {fieldErrors.cropId ? <p className="text-xs text-destructive">{fieldErrors.cropId}</p> : null}
                {cropsError ? <p className="text-xs text-destructive">{cropsError}</p> : null}
                {!cropsLoading && !cropsError && crops.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No active crops are available. An admin must add/activate a crop first.</p>
                ) : null}
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="title">Title <span className="text-destructive">*</span></Label>
                <Input id="title" value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Fresh Rajshahi Mangoes - Himsagar" maxLength={120} aria-invalid={!!fieldErrors.title} />
                {fieldErrors.title ? <p className="text-xs text-destructive">{fieldErrors.title}</p> : null}
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="description">Description <span className="text-destructive">*</span></Label>
                <Textarea id="description" value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Describe the harvest, quality, and pickup/delivery notes..." rows={4} maxLength={2000} aria-invalid={!!fieldErrors.description} />
                {fieldErrors.description ? <p className="text-xs text-destructive">{fieldErrors.description}</p> : null}
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="image">Image URL <span className="text-destructive">*</span></Label>
                <Input id="image" value={form.image} onChange={(e) => set("image", e.target.value)} placeholder="https://..." type="url" aria-invalid={!!fieldErrors.image} />
                {fieldErrors.image ? <p className="text-xs text-destructive">{fieldErrors.image}</p> : <p className="text-xs text-muted-foreground">Use a clear photo of the crop/harvest.</p>}
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/80 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Harvest & pricing</CardTitle>
              <CardDescription>Set capacity, pricing, and the harvest date.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="district">District <span className="text-destructive">*</span></Label>
                <Select value={form.district} onValueChange={(v) => set("district", v ?? "")} disabled={submitting}>
                  <SelectTrigger id="district" className="w-full" aria-invalid={!!fieldErrors.district}>
                    <SelectValue placeholder="Select district" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Bangladesh districts</SelectLabel>
                      {BD_DISTRICTS.map((d) => (<SelectItem key={d} value={d}>{d}</SelectItem>))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {fieldErrors.district ? <p className="text-xs text-destructive">{fieldErrors.district}</p> : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="harvestDate">Harvest date <span className="text-destructive">*</span></Label>
                <Input id="harvestDate" type="date" value={form.harvestDate} min={minHarvestDate} onChange={(e) => set("harvestDate", e.target.value)} aria-invalid={!!fieldErrors.harvestDate} />
                {fieldErrors.harvestDate ? <p className="text-xs text-destructive">{fieldErrors.harvestDate}</p> : <p className="text-xs text-muted-foreground">Must be a future date.</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="totalKg">Total capacity (kg) <span className="text-destructive">*</span></Label>
                <Input id="totalKg" type="number" min="1" step="0.01" inputMode="decimal" value={form.totalKg} onChange={(e) => set("totalKg", e.target.value)} aria-invalid={!!fieldErrors.totalKg} />
                {fieldErrors.totalKg ? <p className="text-xs text-destructive">{fieldErrors.totalKg}</p> : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="minOrderKg">Minimum order (kg) <span className="text-destructive">*</span></Label>
                <Input id="minOrderKg" type="number" min="1" step="0.01" inputMode="decimal" value={form.minOrderKg} onChange={(e) => set("minOrderKg", e.target.value)} aria-invalid={!!fieldErrors.minOrderKg} />
                {fieldErrors.minOrderKg ? <p className="text-xs text-destructive">{fieldErrors.minOrderKg}</p> : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="pricePerKg">Price per kg (BDT) <span className="text-destructive">*</span></Label>
                <Input id="pricePerKg" type="number" min="1" step="0.01" inputMode="decimal" value={form.pricePerKg} onChange={(e) => set("pricePerKg", e.target.value)} aria-invalid={!!fieldErrors.pricePerKg} />
                {fieldErrors.pricePerKg ? <p className="text-xs text-destructive">{fieldErrors.pricePerKg}</p> : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="deliveryCharge">Delivery charge (BDT) <span className="text-destructive">*</span></Label>
                <Input id="deliveryCharge" type="number" min="0" step="0.01" inputMode="decimal" value={form.deliveryCharge} onChange={(e) => set("deliveryCharge", e.target.value)} aria-invalid={!!fieldErrors.deliveryCharge} />
                {fieldErrors.deliveryCharge ? <p className="text-xs text-destructive">{fieldErrors.deliveryCharge}</p> : <p className="text-xs text-muted-foreground">Use 0 if delivery is free.</p>}
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={submitting || cropsLoading}>
              {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <PackagePlus className="size-4" aria-hidden="true" />}
              {submitting ? "Publishing..." : "Publish batch"}
            </Button>
            <Link href="/dashboard/operator/my-batches" className={cn(buttonVariants({ variant: "outline" }))}>Cancel</Link>
            {fieldErrors.farmName ? <p className="text-sm text-destructive">{fieldErrors.farmName}</p> : null}
          </div>
        </div>

        <div className="space-y-4">
          <Card className="border-border/80 bg-muted/20 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Operator identity</CardTitle>
              <CardDescription>These come from your account and cannot be edited here.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Operator name</p>
                <p className="mt-1 font-medium text-foreground">{operatorName || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Operator email</p>
                <p className="mt-1 break-all text-foreground/90">{operatorEmail || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Farm name</p>
                <p className="mt-1 text-foreground/90">{farmName || "Missing (required for batches)"}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/15 bg-primary/[0.03] shadow-sm">
            <CardContent className="space-y-3 py-5 text-sm text-muted-foreground">
              <div className="flex items-start gap-2"><CalendarDays className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" /><p>Harvest date must be in the future.</p></div>
              <div className="flex items-start gap-2"><PackagePlus className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" /><p>New batches are created as <span className="font-medium text-foreground">open</span> and available quantity starts at total capacity.</p></div>
              <div className="flex items-start gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" /><p>District is selected from the official Bangladesh district list.</p></div>
              <div className="flex items-start gap-2"><AlertCircle className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" /><p>Only active crops can be used. Server-side validation remains authoritative.</p></div>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
