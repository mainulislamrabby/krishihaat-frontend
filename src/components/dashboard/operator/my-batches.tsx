"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AlertCircle, Calendar, Eye, Loader2, MoreHorizontal, Package, Pencil, RefreshCw, Trash2, Truck } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, ApiAuthError, publicFetch } from "@/lib/api";
import { formatBdt, formatKg, formatDate } from "@/lib/dashboard";
import { BATCH_STATUS_BADGE_CLASS, BATCH_STATUS_LABELS, soldKg, type BatchRecord, type BatchesResponse, type CropRecord } from "@/lib/dashboard-operator";
import { BD_DISTRICTS } from "@/lib/bd-districts";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";

const ALLOWED: Record<BatchRecord["status"], BatchRecord["status"][]> = {
  open: ["dispatched", "cancelled"],
  dispatched: ["delivered"],
  delivered: [],
  cancelled: [],
};

type LoadState = { status: "loading" } | { status: "error"; message: string } | { status: "ready"; batches: BatchRecord[] };

function todayYmd() { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; }

export function MyBatches({ isVerified }: { isVerified: boolean }) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  const [crops, setCrops] = useState<CropRecord[]>([]);

  // dialogs
  const [editing, setEditing] = useState<BatchRecord | null>(null);
  const [editSaving, setEditSaving] = useState(false);
  const [editErrors, setEditErrors] = useState<Record<string,string>>({});
  const [deleting, setDeleting] = useState<BatchRecord | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [statusTarget, setStatusTarget] = useState<{ batch: BatchRecord; next: BatchRecord["status"] } | null>(null);
  const [statusBusy, setStatusBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setState({ status: "loading" });
      try {
        const res = await apiFetch("/api/batches/operator/my-batches", { method: "GET", cache: "no-store" });
        const payload = (await res.json().catch(() => null)) as BatchesResponse & { message?: string } | null;
        if (!res.ok) throw new Error(payload?.message || "Couldn't load your batches.");
        const batches = Array.isArray(payload?.batches) ? payload!.batches : [];
        if (!cancelled) setState({ status: "ready", batches });
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiAuthError) { setState({ status: "error", message: err.message || "Your session expired. Please log in again." }); return; }
        setState({ status: "error", message: err instanceof Error ? err.message : "Couldn't load your batches." });
      }
    }
    load();
    return () => { cancelled = true; };
  }, [reloadKey]);

  useEffect(() => {
    // load active crops for edit dropdown (best-effort)
    (async () => {
      try {
        const res = await publicFetch("/api/crops", { cache: "no-store" });
        const payload = (await res.json().catch(() => null)) as { crops?: CropRecord[] } | null;
        if (res.ok && Array.isArray(payload?.crops)) setCrops(payload!.crops!.filter(c => c && c.isActive !== false));
      } catch { /* non-blocking */ }
    })();
  }, []);

  function patchBatch(updated: BatchRecord) {
    setState((prev) => prev.status !== "ready" ? prev : { status: "ready", batches: prev.batches.map((b) => b._id === updated._id ? updated : b) });
  }
  function removeBatch(id: string) {
    setState((prev) => prev.status !== "ready" ? prev : { status: "ready", batches: prev.batches.filter((b) => b._id !== id) });
  }

  async function submitEdit() {
    if (!editing) return;
    const b = editing;
    const errors: Record<string,string> = {};
    const sold = soldKg(b);
    if (!b.cropId) errors.cropId = "Crop is required.";
    if (!b.title.trim()) errors.title = "Title is required.";
    if (!b.description.trim()) errors.description = "Description is required.";
    if (!b.image.trim()) errors.image = "Image URL is required.";
    else { try { new URL(b.image.trim()); } catch { errors.image = "Enter a valid URL."; } }
    if (!b.district) errors.district = "District is required.";
    if (!b.harvestDate) errors.harvestDate = "Harvest date is required.";
    else if (b.harvestDate <= todayYmd()) errors.harvestDate = "Harvest date must be a future date.";
    if (!(Number(b.totalKg) > 0)) errors.totalKg = "Total kg must be positive.";
    if (!(Number(b.pricePerKg) > 0)) errors.pricePerKg = "Price per kg must be positive.";
    if (!(Number(b.minOrderKg) > 0)) errors.minOrderKg = "Minimum order must be positive.";
    if (Number(b.deliveryCharge) < 0 || !Number.isFinite(Number(b.deliveryCharge))) errors.deliveryCharge = "Delivery charge cannot be negative.";
    if (Number(b.minOrderKg) > Number(b.totalKg)) errors.minOrderKg = "Minimum order cannot exceed total capacity.";
    if (Number(b.totalKg) < sold) errors.totalKg = `Total kg cannot be lower than ${sold} kg already sold/committed.`;
    setEditErrors(errors);
    if (Object.keys(errors).length) { toast.error("Please fix the highlighted fields."); return; }
    setEditSaving(true);
    try {
      const res = await apiFetch(`/api/batches/operator/my-batches/${b._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          cropId: b.cropId,
          title: b.title.trim(),
          description: b.description.trim(),
          image: b.image.trim(),
          district: b.district,
          harvestDate: b.harvestDate,
          totalKg: Number(b.totalKg),
          pricePerKg: Number(b.pricePerKg),
          minOrderKg: Number(b.minOrderKg),
          deliveryCharge: Number(b.deliveryCharge),
        }),
      });
      const payload = (await res.json().catch(() => null)) as { batch?: BatchRecord; message?: string } | null;
      if (!res.ok) throw new Error(payload?.message || "Couldn't update the batch.");
      if (payload?.batch) patchBatch(payload.batch);
      toast.success("Batch updated.");
      setEditing(null);
    } catch (err) {
      if (err instanceof ApiAuthError) { toast.error(err.message); return; }
      toast.error(err instanceof Error ? err.message : "Couldn't update the batch.");
    } finally { setEditSaving(false); }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      const res = await apiFetch(`/api/batches/operator/my-batches/${deleting._id}`, { method: "DELETE" });
      const payload = (await res.json().catch(() => null)) as { message?: string } | null;
      if (!res.ok) throw new Error(payload?.message || "Couldn't delete the batch.");
      removeBatch(deleting._id);
      toast.success("Batch deleted.");
      setDeleting(null);
    } catch (err) {
      if (err instanceof ApiAuthError) { toast.error(err.message); return; }
      toast.error(err instanceof Error ? err.message : "Couldn't delete the batch.");
    } finally { setDeleteBusy(false); }
  }

  async function confirmStatus() {
    if (!statusTarget) return;
    setStatusBusy(true);
    try {
      const res = await apiFetch(`/api/batches/operator/my-batches/${statusTarget.batch._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: statusTarget.next }),
      });
      const payload = (await res.json().catch(() => null)) as { batch?: BatchRecord; message?: string } | null;
      if (!res.ok) throw new Error(payload?.message || "Couldn't change batch status.");
      if (payload?.batch) patchBatch(payload.batch);
      toast.success(`Batch marked as ${BATCH_STATUS_LABELS[statusTarget.next].toLowerCase()}.`);
      setStatusTarget(null);
    } catch (err) {
      if (err instanceof ApiAuthError) { toast.error(err.message); return; }
      toast.error(err instanceof Error ? err.message : "Couldn't change batch status.");
    } finally { setStatusBusy(false); }
  }

  const editSold = editing ? soldKg(editing) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">My Batches</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage your harvest listings, status, and buyer orders.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => setReloadKey((k) => k + 1)} disabled={state.status === "loading"}>
            <RefreshCw className={cn("size-4", state.status === "loading" && "animate-spin")} aria-hidden="true" /> Refresh
          </Button>
          {isVerified ? (
            <Link href="/dashboard/operator/add-batch" className={cn(buttonVariants())}>Add batch</Link>
          ) : (
            <span className={cn(buttonVariants(), "pointer-events-none opacity-50")} aria-disabled="true">Add batch</span>
          )}
        </div>
      </div>

      {!isVerified && (
        <Card className="border-amber-200 bg-amber-50/70 dark:border-amber-900/50 dark:bg-amber-950/20">
          <CardContent className="py-4 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Verification pending.</span> You can view your batches, but creating and managing batches requires admin verification.
          </CardContent>
        </Card>
      )}

      {state.status === "loading" ? (
        <Card className="border-border/80"><CardContent className="space-y-3 py-6">{Array.from({length:5}).map((_,i)=><Skeleton key={i} className="h-12 w-full" />)}</CardContent></Card>
      ) : state.status === "error" ? (
        <Card className="border-destructive/20 bg-destructive/[0.03]">
          <CardContent className="flex flex-col items-start gap-4 py-8 sm:flex-row sm:items-center">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive"><AlertCircle className="size-5" aria-hidden="true" /></span>
            <div className="min-w-0 flex-1"><p className="font-medium text-foreground">Couldn&apos;t load your batches</p><p className="mt-1 text-sm text-muted-foreground">{state.message}</p></div>
            <Button type="button" variant="outline" onClick={() => setReloadKey((k)=>k+1)}><RefreshCw className="size-4" aria-hidden="true" /> Try again</Button>
          </CardContent>
        </Card>
      ) : state.batches.length === 0 ? (
        <Card className="border-dashed border-border/80">
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary"><Package className="size-6" aria-hidden="true" /></span>
            <div><p className="font-medium text-foreground">No batches yet</p><p className="mt-1 max-w-sm text-sm text-muted-foreground">When you publish a harvest batch, it will appear here for management.</p></div>
            {isVerified ? <Link href="/dashboard/operator/add-batch" className={cn(buttonVariants(), "mt-2")}>Add your first batch</Link> : null}
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border border-border/80 bg-card shadow-sm lg:block">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead>Batch</TableHead>
                  <TableHead>Crop</TableHead>
                  <TableHead>Harvest</TableHead>
                  <TableHead className="text-right">Sold / Total</TableHead>
                  <TableHead className="text-right">Price/kg</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.batches.map((batch) => {
                  const actions = ALLOWED[batch.status];
                  return (
                    <TableRow key={batch._id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted">
                            {batch.image ? <Image src={batch.image} alt={batch.title} fill className="object-cover" sizes="44px" /> : <div className="flex h-full items-center justify-center text-muted-foreground"><Package className="size-4" /></div>}
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-[220px] truncate font-medium text-foreground">{batch.title}</p>
                            <p className="truncate text-xs text-muted-foreground">{batch.district}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{batch.cropName}</TableCell>
                      <TableCell className="text-muted-foreground"><span className="inline-flex items-center gap-1.5"><Calendar className="size-3.5" aria-hidden="true" />{formatDate(batch.harvestDate)}</span></TableCell>
                      <TableCell className="text-right font-medium tabular-nums">{formatKg(soldKg(batch))} / {formatKg(batch.totalKg)}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatBdt(batch.pricePerKg)}</TableCell>
                      <TableCell><Badge variant="outline" className={cn("font-medium", BATCH_STATUS_BADGE_CLASS[batch.status])}>{BATCH_STATUS_LABELS[batch.status]}</Badge></TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/dashboard/operator/my-batches/${batch._id}`} className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}><Eye className="size-4" aria-hidden="true" /><span className="sr-only sm:not-sr-only sm:ml-1.5">Orders</span></Link>
                          <DropdownMenu>
                            <DropdownMenuTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }))} aria-label="Batch actions"><MoreHorizontal className="size-4" /></DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuGroup>
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => { setEditErrors({}); setEditing({ ...batch }); }} disabled={batch.status !== "open" || !isVerified}><Pencil className="size-4" /> Edit batch</DropdownMenuItem>
                                <DropdownMenuItem variant="destructive" onClick={() => setDeleting(batch)} disabled={batch.status !== "open" || !isVerified}><Trash2 className="size-4" /> Delete</DropdownMenuItem>
                              </DropdownMenuGroup>
                              {actions.length > 0 && (<><DropdownMenuSeparator /><DropdownMenuGroup><DropdownMenuLabel>Status</DropdownMenuLabel>
                                {actions.includes("dispatched") && <DropdownMenuItem onClick={() => setStatusTarget({ batch, next: "dispatched" })} disabled={!isVerified}><Truck className="size-4" /> Mark dispatched</DropdownMenuItem>}
                                {actions.includes("delivered") && <DropdownMenuItem onClick={() => setStatusTarget({ batch, next: "delivered" })} disabled={!isVerified}><Package className="size-4" /> Mark delivered</DropdownMenuItem>}
                                {actions.includes("cancelled") && <DropdownMenuItem variant="destructive" onClick={() => setStatusTarget({ batch, next: "cancelled" })} disabled={!isVerified}><AlertCircle className="size-4" /> Cancel batch</DropdownMenuItem>}
                              </DropdownMenuGroup></>)}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile cards */}
          <div className="grid gap-4 lg:hidden">
            {state.batches.map((batch) => {
              const actions = ALLOWED[batch.status];
              return (
                <Card key={batch._id} className="overflow-hidden border-border/80 shadow-sm">
                  <div className="flex gap-4 p-4">
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-muted">
                      {batch.image ? <Image src={batch.image} alt={batch.title} fill className="object-cover" sizes="80px" /> : <div className="flex h-full items-center justify-center text-muted-foreground"><Package className="size-5" /></div>}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-foreground">{batch.title}</p>
                          <p className="text-xs text-muted-foreground">{batch.cropName} ? {batch.district}</p>
                        </div>
                        <Badge variant="outline" className={cn("shrink-0 font-medium", BATCH_STATUS_BADGE_CLASS[batch.status])}>{BATCH_STATUS_LABELS[batch.status]}</Badge>
                      </div>
                      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                        <div><dt className="text-muted-foreground">Sold / Total</dt><dd className="font-medium text-foreground tabular-nums">{formatKg(soldKg(batch))} / {formatKg(batch.totalKg)}</dd></div>
                        <div><dt className="text-muted-foreground">Price</dt><dd className="font-medium text-foreground tabular-nums">{formatBdt(batch.pricePerKg)}/kg</dd></div>
                        <div className="col-span-2"><dt className="text-muted-foreground">Harvest</dt><dd className="font-medium text-foreground">{formatDate(batch.harvestDate)}</dd></div>
                      </dl>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 border-t border-border/70 bg-muted/20 px-4 py-3">
                    <Link href={`/dashboard/operator/my-batches/${batch._id}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}><Eye className="size-4" aria-hidden="true" /> View orders</Link>
                    <Button type="button" variant="outline" size="sm" disabled={batch.status !== "open" || !isVerified} onClick={() => { setEditErrors({}); setEditing({ ...batch }); }}><Pencil className="size-4" aria-hidden="true" /> Edit</Button>
                    {actions.includes("dispatched") && <Button type="button" variant="outline" size="sm" disabled={!isVerified} onClick={() => setStatusTarget({batch,next:"dispatched"})}>Dispatch</Button>}
                    {actions.includes("delivered") && <Button type="button" variant="outline" size="sm" disabled={!isVerified} onClick={() => setStatusTarget({batch,next:"delivered"})}>Mark delivered</Button>}
                    {actions.includes("cancelled") && <Button type="button" variant="outline" size="sm" className="text-destructive hover:text-destructive" disabled={!isVerified} onClick={() => setStatusTarget({batch,next:"cancelled"})}>Cancel</Button>}
                    <Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive" disabled={batch.status !== "open" || !isVerified} onClick={() => setDeleting(batch)}><Trash2 className="size-4" aria-hidden="true" /> Delete</Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Edit dialog */}
      <Dialog open={!!editing} onOpenChange={(open) => { if (!open && !editSaving) { setEditing(null); setEditErrors({}); } }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit batch</DialogTitle>
            <DialogDescription>Only open batches can be edited. Sold quantity: {formatKg(editSold)}.</DialogDescription>
          </DialogHeader>
          {editing && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="e-crop">Crop</Label>
                <Select value={editing.cropId} onValueChange={(v) => setEditing({ ...editing, cropId: v ?? "" })}>
                  <SelectTrigger id="e-crop" className="w-full" aria-invalid={!!editErrors.cropId}><SelectValue placeholder="Select crop" /></SelectTrigger>
                  <SelectContent><SelectGroup><SelectLabel>Active crops</SelectLabel>
                    {/* include current crop even if not in active list */}
                    {editing.cropId && !crops.some(c=>c._id===editing.cropId) ? <SelectItem value={editing.cropId}>{editing.cropName || "Current crop"}</SelectItem> : null}
                    {crops.map((c) => <SelectItem key={c._id} value={c._id}>{c.name}{c.category ? ` (${c.category})` : ""}</SelectItem>)}
                  </SelectGroup></SelectContent>
                </Select>
                {editErrors.cropId ? <p className="text-xs text-destructive">{editErrors.cropId}</p> : null}
              </div>
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="e-title">Title</Label><Input id="e-title" value={editing.title} onChange={(e)=>setEditing({...editing,title:e.target.value})} aria-invalid={!!editErrors.title} />{editErrors.title ? <p className="text-xs text-destructive">{editErrors.title}</p> : null}</div>
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="e-desc">Description</Label><Textarea id="e-desc" rows={3} value={editing.description} onChange={(e)=>setEditing({...editing,description:e.target.value})} aria-invalid={!!editErrors.description} />{editErrors.description ? <p className="text-xs text-destructive">{editErrors.description}</p> : null}</div>
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="e-image">Image URL</Label><Input id="e-image" value={editing.image} onChange={(e)=>setEditing({...editing,image:e.target.value})} aria-invalid={!!editErrors.image} />{editErrors.image ? <p className="text-xs text-destructive">{editErrors.image}</p> : null}</div>
              <div className="space-y-2"><Label>District</Label>
                <Select value={editing.district} onValueChange={(v)=>setEditing({...editing,district:v ?? ""})}>
                  <SelectTrigger className="w-full" aria-invalid={!!editErrors.district}><SelectValue placeholder="Select district" /></SelectTrigger>
                  <SelectContent><SelectGroup><SelectLabel>Districts</SelectLabel>{BD_DISTRICTS.map(d=><SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectGroup></SelectContent>
                </Select>
                {editErrors.district ? <p className="text-xs text-destructive">{editErrors.district}</p> : null}
              </div>
              <div className="space-y-2"><Label htmlFor="e-date">Harvest date</Label><Input id="e-date" type="date" value={editing.harvestDate?.slice(0,10) || ""} onChange={(e)=>setEditing({...editing,harvestDate:e.target.value})} aria-invalid={!!editErrors.harvestDate} />{editErrors.harvestDate ? <p className="text-xs text-destructive">{editErrors.harvestDate}</p> : null}</div>
              <div className="space-y-2"><Label htmlFor="e-total">Total kg</Label><Input id="e-total" type="number" min={editSold || 1} step="0.01" value={editing.totalKg} onChange={(e)=>setEditing({...editing,totalKg:Number(e.target.value)})} aria-invalid={!!editErrors.totalKg} />{editErrors.totalKg ? <p className="text-xs text-destructive">{editErrors.totalKg}</p> : <p className="text-xs text-muted-foreground">Cannot be below {formatKg(editSold)} sold/committed.</p>}</div>
              <div className="space-y-2"><Label htmlFor="e-min">Min order (kg)</Label><Input id="e-min" type="number" min="1" step="0.01" value={editing.minOrderKg} onChange={(e)=>setEditing({...editing,minOrderKg:Number(e.target.value)})} aria-invalid={!!editErrors.minOrderKg} />{editErrors.minOrderKg ? <p className="text-xs text-destructive">{editErrors.minOrderKg}</p> : null}</div>
              <div className="space-y-2"><Label htmlFor="e-price">Price per kg (BDT)</Label><Input id="e-price" type="number" min="1" step="0.01" value={editing.pricePerKg} onChange={(e)=>setEditing({...editing,pricePerKg:Number(e.target.value)})} aria-invalid={!!editErrors.pricePerKg} />{editErrors.pricePerKg ? <p className="text-xs text-destructive">{editErrors.pricePerKg}</p> : null}</div>
              <div className="space-y-2"><Label htmlFor="e-delivery">Delivery charge (BDT)</Label><Input id="e-delivery" type="number" min="0" step="0.01" value={editing.deliveryCharge} onChange={(e)=>setEditing({...editing,deliveryCharge:Number(e.target.value)})} aria-invalid={!!editErrors.deliveryCharge} />{editErrors.deliveryCharge ? <p className="text-xs text-destructive">{editErrors.deliveryCharge}</p> : null}</div>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setEditing(null)} disabled={editSaving}>Cancel</Button>
            <Button type="button" onClick={submitEdit} disabled={editSaving}>{editSaving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}{editSaving ? "Saving..." : "Save changes"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete dialog */}
      <Dialog open={!!deleting} onOpenChange={(open) => { if (!open && !deleteBusy) setDeleting(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete batch?</DialogTitle>
            <DialogDescription>
              This will permanently remove <span className="font-medium text-foreground">{deleting?.title}</span>. You can only delete a batch that has no confirmed orders.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleting(null)} disabled={deleteBusy}>Keep batch</Button>
            <Button type="button" variant="destructive" onClick={confirmDelete} disabled={deleteBusy}>{deleteBusy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Trash2 className="size-4" aria-hidden="true" />}{deleteBusy ? "Deleting..." : "Delete batch"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Status dialog */}
      <Dialog open={!!statusTarget} onOpenChange={(open) => { if (!open && !statusBusy) setStatusTarget(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {statusTarget?.next === "cancelled" ? "Cancel this batch?" : statusTarget?.next === "dispatched" ? "Mark batch as dispatched?" : "Mark batch as delivered?"}
            </DialogTitle>
            <DialogDescription>
              {statusTarget?.next === "cancelled"
                ? "Canceling this batch will cancel its confirmed orders and mark paid orders as refund pending."
                : statusTarget?.next === "dispatched"
                  ? "Dispatching will move confirmed orders for this batch to dispatched. This cannot be undone."
                  : "Marking delivered will move dispatched orders for this batch to delivered. This is a final state."}
            </DialogDescription>
          </DialogHeader>
          {statusTarget && (
            <div className="rounded-lg border border-border/70 bg-muted/30 px-3 py-2 text-sm">
              <p className="font-medium text-foreground">{statusTarget.batch.title}</p>
              <p className="mt-0.5 text-muted-foreground">{BATCH_STATUS_LABELS[statusTarget.batch.status]} ? {BATCH_STATUS_LABELS[statusTarget.next]}</p>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setStatusTarget(null)} disabled={statusBusy}>Go back</Button>
            <Button type="button" variant={statusTarget?.next === "cancelled" ? "destructive" : "default"} onClick={confirmStatus} disabled={statusBusy}>
              {statusBusy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              {statusBusy ? "Updating..." : statusTarget?.next === "cancelled" ? "Cancel batch" : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

