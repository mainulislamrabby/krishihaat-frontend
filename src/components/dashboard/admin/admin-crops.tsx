"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  AlertCircle,
  Boxes,
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sprout,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch, ApiAuthError } from "@/lib/api";
import { CROP_CATEGORIES, type AdminCropRecord, type AdminCropsResponse, type CropCategory } from "@/lib/dashboard-admin";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";

type CropForm = {
  name: string;
  category: CropCategory | "";
  image: string;
  season: string;
  description: string;
  isActive: boolean;
};

const EMPTY_FORM: CropForm = {
  name: "",
  category: "",
  image: "",
  season: "",
  description: "",
  isActive: true,
};

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; crops: AdminCropRecord[] };

function validateCrop(form: CropForm): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!form.name.trim()) errors.name = "Crop name is required.";
  else if (form.name.trim().length > 120) errors.name = "Crop name must be 120 characters or fewer.";
  if (!form.category || !CROP_CATEGORIES.includes(form.category as CropCategory)) {
    errors.category = "Select a valid crop category.";
  }
  if (form.image.trim()) {
    try {
      const url = new URL(form.image.trim());
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        errors.image = "Image must be an http(s) URL.";
      }
    } catch {
      errors.image = "Enter a valid http(s) image URL.";
    }
  }
  if (form.season.trim().length > 120) errors.season = "Season must be 120 characters or fewer.";
  if (form.description.trim().length > 2000) errors.description = "Description must be 2000 characters or fewer.";
  return errors;
}

function toForm(crop: AdminCropRecord | null): CropForm {
  if (!crop) return { ...EMPTY_FORM };
  return {
    name: crop.name || "",
    category: (CROP_CATEGORIES.includes(crop.category as CropCategory) ? crop.category : "") as CropCategory | "",
    image: crop.image || "",
    season: crop.season || "",
    description: crop.description || "",
    isActive: crop.isActive !== false,
  };
}

export function AdminCrops() {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCropRecord | null>(null);
  const [form, setForm] = useState<CropForm>({ ...EMPTY_FORM });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formBusy, setFormBusy] = useState(false);

  const [deleting, setDeleting] = useState<AdminCropRecord | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [toggleTarget, setToggleTarget] = useState<AdminCropRecord | null>(null);
  const [toggleBusy, setToggleBusy] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setState({ status: "loading" });
      try {
        const params = new URLSearchParams({ page: String(page), limit: "20" });
        const res = await apiFetch(`/api/crops/admin?${params.toString()}`, { method: "GET", cache: "no-store" });
        const payload = (await res.json().catch(() => null)) as AdminCropsResponse & { message?: string } | null;
        if (!res.ok) throw new Error(payload?.message || "Couldn't load crops.");
        const crops = Array.isArray(payload?.crops) ? payload!.crops : [];
        const filtered = debouncedSearch
          ? crops.filter((c) =>
              [c.name, c.category, c.season, c.description]
                .join(" ")
                .toLowerCase()
                .includes(debouncedSearch.toLowerCase()),
            )
          : crops;
        if (cancelled) return;
        setTotal(payload?.pagination?.total ?? filtered.length);
        setTotalPages(payload?.pagination?.totalPages ?? 1);
        setState({ status: "ready", crops: filtered });
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiAuthError) {
          setState({ status: "error", message: err.message || "Your session expired. Please log in again." });
          return;
        }
        setState({ status: "error", message: err instanceof Error ? err.message : "Couldn't load crops." });
      }
    }
    load();
    return () => { cancelled = true; };
  }, [page, debouncedSearch, reloadKey]);

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY_FORM });
    setFormErrors({});
    setFormOpen(true);
  }

  function openEdit(crop: AdminCropRecord) {
    setEditing(crop);
    setForm(toForm(crop));
    setFormErrors({});
    setFormOpen(true);
  }

  async function submitForm() {
    const errors = validateCrop(form);
    setFormErrors(errors);
    if (Object.keys(errors).length) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setFormBusy(true);
    try {
      const payloadBody = {
        name: form.name.trim(),
        category: form.category as CropCategory,
        image: form.image.trim(),
        season: form.season.trim(),
        description: form.description.trim(),
        isActive: form.isActive,
      };
      const res = await apiFetch(editing ? `/api/crops/${editing._id}` : "/api/crops", {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify(payloadBody),
      });
      const payload = (await res.json().catch(() => null)) as { crop?: AdminCropRecord; message?: string } | null;
      if (!res.ok) throw new Error(payload?.message || "Couldn't save the crop.");
      toast.success(editing ? "Crop updated." : "Crop created.");
      setFormOpen(false);
      setReloadKey((k) => k + 1);
    } catch (err) {
      if (err instanceof ApiAuthError) {
        toast.error(err.message);
        return;
      }
      toast.error(err instanceof Error ? err.message : "Couldn't save the crop.");
    } finally {
      setFormBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError("");
    try {
      const res = await apiFetch(`/api/crops/${deleting._id}`, { method: "DELETE" });
      const payload = (await res.json().catch(() => null)) as { message?: string } | null;
      if (!res.ok) {
        throw new Error(payload?.message || "Couldn't delete the crop.");
      }
      toast.success(`Crop "${deleting.name}" deleted.`);
      setDeleting(null);
      setReloadKey((k) => k + 1);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Couldn't delete the crop.";
      setDeleteError(message);
      toast.error(message);
    } finally {
      setDeleteBusy(false);
    }
  }

  async function confirmToggle() {
    if (!toggleTarget) return;
    setToggleBusy(true);
    try {
      const nextActive = !toggleTarget.isActive;
      const res = await apiFetch(`/api/crops/${toggleTarget._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: nextActive }),
      });
      const payload = (await res.json().catch(() => null)) as { message?: string } | null;
      if (!res.ok) throw new Error(payload?.message || "Couldn't update crop status.");
      toast.success(nextActive ? "Crop activated." : "Crop deactivated.");
      setToggleTarget(null);
      setReloadKey((k) => k + 1);
    } catch (err) {
      if (err instanceof ApiAuthError) {
        toast.error(err.message);
        return;
      }
      toast.error(err instanceof Error ? err.message : "Couldn't update crop status.");
    } finally {
      setToggleBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Crop Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Maintain the crop catalog used by operators when publishing harvest batches.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => setReloadKey((k) => k + 1)} disabled={state.status === "loading"}>
            <RefreshCw className={cn("size-4", state.status === "loading" && "animate-spin")} aria-hidden="true" /> Refresh
          </Button>
          <Button type="button" onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" /> Add crop
          </Button>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by name, category, or season..."
          className="pl-9"
          aria-label="Filter crops"
        />
      </div>

      {state.status === "loading" ? (
        <Card className="border-border/80">
          <CardContent className="space-y-3 py-6">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
          </CardContent>
        </Card>
      ) : state.status === "error" ? (
        <Card className="border-destructive/20 bg-destructive/[0.03]">
          <CardContent className="flex flex-col items-start gap-4 py-8 sm:flex-row sm:items-center">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-foreground">Couldn&apos;t load crops</p>
              <p className="mt-1 text-sm text-muted-foreground">{state.message}</p>
            </div>
            <Button type="button" variant="outline" onClick={() => setReloadKey((k) => k + 1)}>
              <RefreshCw className="size-4" aria-hidden="true" /> Try again
            </Button>
          </CardContent>
        </Card>
      ) : state.crops.length === 0 ? (
        <Card className="border-dashed border-border/80">
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Boxes className="size-6" aria-hidden="true" />
            </span>
            <div>
              <p className="font-medium text-foreground">{debouncedSearch ? "No matching crops" : "No crops yet"}</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                {debouncedSearch
                  ? "Try another search term or clear the filter."
                  : "Add the first crop to the catalog so operators can publish harvest batches."}
              </p>
            </div>
            {!debouncedSearch && <Button type="button" onClick={openCreate} className="mt-2">Add crop</Button>}
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border border-border/80 bg-card shadow-sm lg:block">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead>Crop</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Season</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.crops.map((crop) => (
                  <TableRow key={crop._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted">
                          {crop.image ? (
                            <Image src={crop.image} alt={crop.name} fill unoptimized className="object-cover" sizes="44px" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-muted-foreground"><Sprout className="size-4" /></div>
                          )}
                        </div>
                        <p className="max-w-[220px] font-medium text-foreground">{crop.name}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{crop.category}</TableCell>
                    <TableCell className="text-muted-foreground">{crop.season || "-"}</TableCell>
                    <TableCell className="max-w-[260px] truncate text-muted-foreground" title={crop.description || ""}>{crop.description || "-"}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          "font-medium",
                          crop.isActive !== false
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300"
                            : "border-stone-200 bg-stone-100 text-stone-700 dark:border-stone-800 dark:bg-stone-900/60 dark:text-stone-300",
                        )}
                      >
                        {crop.isActive !== false ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button type="button" variant="ghost" size="sm" onClick={() => openEdit(crop)}>
                          <Pencil className="size-4" aria-hidden="true" /> Edit
                        </Button>
                        <Button type="button" variant="outline" size="sm" onClick={() => setToggleTarget(crop)}>
                          {crop.isActive !== false ? "Deactivate" : "Activate"}
                        </Button>
                        <Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => { setDeleteError(""); setDeleting(crop); }}>
                          <Trash2 className="size-4" aria-hidden="true" /> Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile cards */}
          <div className="grid gap-4 lg:hidden">
            {state.crops.map((crop) => (
              <Card key={crop._id} className="overflow-hidden border-border/80 shadow-sm">
                <CardContent className="flex gap-4 p-4">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-muted">
                    {crop.image ? (
                      <Image src={crop.image} alt={crop.name} fill unoptimized className="object-cover" sizes="80px" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-muted-foreground"><Sprout className="size-5" /></div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">{crop.name}</p>
                        <p className="text-xs text-muted-foreground">{crop.category}{crop.season ? ` · ${crop.season}` : ""}</p>
                      </div>
                      <Badge variant="outline" className={cn("shrink-0 font-medium", crop.isActive !== false ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-stone-200 bg-stone-100 text-stone-700")}>
                        {crop.isActive !== false ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    {crop.description ? <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{crop.description}</p> : null}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button type="button" variant="outline" size="sm" onClick={() => openEdit(crop)}><Pencil className="size-3.5" aria-hidden="true" /> Edit</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => setToggleTarget(crop)}>{crop.isActive !== false ? "Deactivate" : "Activate"}</Button>
                      <Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => { setDeleteError(""); setDeleting(crop); }}><Trash2 className="size-3.5" aria-hidden="true" /> Delete</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
            <p>{total} crop{total === 1 ? "" : "s"} in catalog</p>
            {totalPages > 1 && (
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</Button>
                <span>Page {page} of {totalPages}</span>
                <Button type="button" variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Next</Button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Create / Edit dialog */}
      <Dialog open={formOpen} onOpenChange={(open) => { if (!open && !formBusy) setFormOpen(false); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit crop" : "Add crop"}</DialogTitle>
            <DialogDescription>Crop details are validated by the server before being saved.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="crop-name">Name *</Label>
              <Input id="crop-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-invalid={!!formErrors.name} placeholder="e.g. Himsagar Mango" />
              {formErrors.name ? <p className="text-xs text-destructive">{formErrors.name}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="crop-category">Category *</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v as CropCategory | "" })}>
                <SelectTrigger id="crop-category" className="w-full" aria-invalid={!!formErrors.category}><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {CROP_CATEGORIES.map((category) => <SelectItem key={category} value={category}>{category}</SelectItem>)}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {formErrors.category ? <p className="text-xs text-destructive">{formErrors.category}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="crop-season">Season</Label>
              <Input id="crop-season" value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value })} aria-invalid={!!formErrors.season} placeholder="e.g. Summer" />
              {formErrors.season ? <p className="text-xs text-destructive">{formErrors.season}</p> : null}
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="crop-image">Image URL</Label>
              <Input id="crop-image" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} aria-invalid={!!formErrors.image} placeholder="https://..." />
              {formErrors.image ? <p className="text-xs text-destructive">{formErrors.image}</p> : null}
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="crop-description">Description</Label>
              <Textarea id="crop-description" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} aria-invalid={!!formErrors.description} />
              {formErrors.description ? <p className="text-xs text-destructive">{formErrors.description}</p> : null}
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <Checkbox id="crop-active" checked={form.isActive} onCheckedChange={(checked) => setForm({ ...form, isActive: checked === true })} />
              <Label htmlFor="crop-active">Active (available for new batches)</Label>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setFormOpen(false)} disabled={formBusy}>Cancel</Button>
            <Button type="button" onClick={submitForm} disabled={formBusy}>
              {formBusy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              {formBusy ? "Saving..." : editing ? "Save changes" : "Create crop"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Activate / deactivate dialog */}
      <Dialog open={!!toggleTarget} onOpenChange={(open) => { if (!open && !toggleBusy) setToggleTarget(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{toggleTarget?.isActive !== false ? "Deactivate this crop?" : "Activate this crop?"}</DialogTitle>
            <DialogDescription>
              {toggleTarget?.isActive !== false
                ? `Deactivating "${toggleTarget?.name}" prevents operators from using it in new batches. Existing batches remain unchanged.`
                : `Activating "${toggleTarget?.name}" makes it available for new batches again.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setToggleTarget(null)} disabled={toggleBusy}>Go back</Button>
            <Button type="button" onClick={confirmToggle} disabled={toggleBusy}>
              {toggleBusy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : toggleTarget?.isActive !== false ? <XCircle className="size-4" aria-hidden="true" /> : <CheckCircle2 className="size-4" aria-hidden="true" />}
              {toggleBusy ? "Updating..." : toggleTarget?.isActive !== false ? "Deactivate crop" : "Activate crop"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete dialog */}
      <Dialog open={!!deleting} onOpenChange={(open) => { if (!open && !deleteBusy) { setDeleting(null); setDeleteError(""); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete crop?</DialogTitle>
            <DialogDescription>
              This will permanently remove <span className="font-medium text-foreground">{deleting?.name}</span> from the crop catalog.
            </DialogDescription>
          </DialogHeader>
          {deleteError ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2.5 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              <p className="font-medium">Deletion blocked</p>
              <p className="mt-1 leading-relaxed">{deleteError}</p>
              <p className="mt-1 text-xs opacity-90">Tip: deactivate the crop instead to keep existing batch references intact.</p>
            </div>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => { setDeleting(null); setDeleteError(""); }} disabled={deleteBusy}>Keep crop</Button>
            <Button type="button" variant="destructive" onClick={confirmDelete} disabled={deleteBusy}>
              {deleteBusy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Trash2 className="size-4" aria-hidden="true" />}
              {deleteBusy ? "Deleting..." : "Delete crop"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
