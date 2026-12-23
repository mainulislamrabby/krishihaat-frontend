"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AlertCircle, Calendar, Eye, Package, RefreshCw, Search } from "lucide-react";
import { apiFetch, ApiAuthError } from "@/lib/api";
import { formatBdt, formatDate, formatKg } from "@/lib/dashboard";
import { BATCH_STATUS_BADGE_CLASS, BATCH_STATUS_LABELS, type BatchStatus } from "@/lib/dashboard-operator";
import type { AdminBatchRecord, AdminBatchesResponse } from "@/lib/dashboard-admin";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; batches: AdminBatchRecord[] };

const STATUSES: BatchStatus[] = ["open", "dispatched", "delivered", "cancelled"];

export function AdminBatches() {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BatchStatus | "all">("all");
  const [inspecting, setInspecting] = useState<AdminBatchRecord | null>(null);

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
        if (statusFilter !== "all") params.set("status", statusFilter);
        if (debouncedSearch) params.set("search", debouncedSearch);
        const res = await apiFetch(`/api/admin/batches?${params.toString()}`, { method: "GET", cache: "no-store" });
        const payload = (await res.json().catch(() => null)) as AdminBatchesResponse & { message?: string } | null;
        if (!res.ok || !Array.isArray(payload?.batches)) {
          throw new Error(payload?.message || "Couldn't load batches.");
        }
        if (cancelled) return;
        setMeta(payload!.meta);
        setState({ status: "ready", batches: payload!.batches });
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiAuthError) {
          setState({ status: "error", message: err.message || "Your session expired. Please log in again." });
          return;
        }
        setState({ status: "error", message: err instanceof Error ? err.message : "Couldn't load batches." });
      }
    }
    load();
    return () => { cancelled = true; };
  }, [page, statusFilter, debouncedSearch, reloadKey]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">All Batches</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Read-only overview of every harvest batch across all operators and statuses.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => setReloadKey((k) => k + 1)} disabled={state.status === "loading"}>
          <RefreshCw className={cn("size-4", state.status === "loading" && "animate-spin")} aria-hidden="true" /> Refresh
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, crop, operator, district..."
            className="pl-9"
            aria-label="Search batches"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="batch-status-filter" className="sr-only">Status filter</Label>
          <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v as BatchStatus | "all"); setPage(1); }}>
            <SelectTrigger id="batch-status-filter" className="w-full"><SelectValue placeholder="Filter by status" /></SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">All statuses</SelectItem>
                {STATUSES.map((status) => <SelectItem key={status} value={status}>{BATCH_STATUS_LABELS[status]}</SelectItem>)}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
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
              <p className="font-medium text-foreground">Couldn&apos;t load batches</p>
              <p className="mt-1 text-sm text-muted-foreground">{state.message}</p>
            </div>
            <Button type="button" variant="outline" onClick={() => setReloadKey((k) => k + 1)}>
              <RefreshCw className="size-4" aria-hidden="true" /> Try again
            </Button>
          </CardContent>
        </Card>
      ) : state.batches.length === 0 ? (
        <Card className="border-dashed border-border/80">
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Package className="size-6" aria-hidden="true" />
            </span>
            <div>
              <p className="font-medium text-foreground">No matching batches</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">Try another search term or status filter.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-xl border border-border/80 bg-card shadow-sm lg:block">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead>Batch</TableHead>
                  <TableHead>Crop</TableHead>
                  <TableHead>Operator</TableHead>
                  <TableHead>District</TableHead>
                  <TableHead>Harvest</TableHead>
                  <TableHead className="text-right">Available / Total</TableHead>
                  <TableHead className="text-right">Price/kg</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.batches.map((batch) => (
                  <TableRow key={batch._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative size-10 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted">
                          {batch.image ? (
                            <Image src={batch.image} alt={batch.title} fill unoptimized className="object-cover" sizes="40px" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-muted-foreground"><Package className="size-4" /></div>
                          )}
                        </div>
                        <p className="max-w-[200px] truncate font-medium text-foreground">{batch.title}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{batch.cropName}</TableCell>
                    <TableCell>
                      <p className="max-w-[180px] truncate text-foreground">{batch.operatorName || "Operator"}</p>
                      <p className="max-w-[200px] truncate text-xs text-muted-foreground">{batch.operatorEmail}</p>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{batch.district}</TableCell>
                    <TableCell className="text-muted-foreground"><span className="inline-flex items-center gap-1.5"><Calendar className="size-3.5" aria-hidden="true" />{formatDate(batch.harvestDate)}</span></TableCell>
                    <TableCell className="text-right font-medium tabular-nums">{formatKg(batch.availableKg)} / {formatKg(batch.totalKg)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatBdt(batch.pricePerKg)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn("font-medium", BATCH_STATUS_BADGE_CLASS[batch.status])}>
                        {BATCH_STATUS_LABELS[batch.status] ?? batch.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button type="button" variant="ghost" size="sm" onClick={() => setInspecting(batch)}>
                        <Eye className="size-4" aria-hidden="true" /> View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="grid gap-4 lg:hidden">
            {state.batches.map((batch) => (
              <Card key={batch._id} className="overflow-hidden border-border/80 shadow-sm">
                <CardContent className="flex gap-4 p-4">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-muted">
                    {batch.image ? (
                      <Image src={batch.image} alt={batch.title} fill unoptimized className="object-cover" sizes="80px" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-muted-foreground"><Package className="size-5" /></div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate font-semibold text-foreground">{batch.title}</p>
                      <Badge variant="outline" className={cn("shrink-0 font-medium", BATCH_STATUS_BADGE_CLASS[batch.status])}>
                        {BATCH_STATUS_LABELS[batch.status] ?? batch.status}
                      </Badge>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">{batch.cropName} · {batch.district}</p>
                    <p className="truncate text-xs text-muted-foreground">{batch.operatorName || "Operator"} ({batch.operatorEmail})</p>
                    <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                      <div><dt className="text-muted-foreground">Harvest</dt><dd className="font-medium text-foreground">{formatDate(batch.harvestDate)}</dd></div>
                      <div><dt className="text-muted-foreground">Price/kg</dt><dd className="font-medium text-foreground">{formatBdt(batch.pricePerKg)}</dd></div>
                      <div className="col-span-2"><dt className="text-muted-foreground">Available / Total</dt><dd className="font-medium text-foreground tabular-nums">{formatKg(batch.availableKg)} / {formatKg(batch.totalKg)}</dd></div>
                    </dl>
                    <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => setInspecting(batch)}>
                      <Eye className="size-3.5" aria-hidden="true" /> View details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
            <p>{meta.total} batch{meta.total === 1 ? "" : "es"}</p>
            {meta.totalPages > 1 && (
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</Button>
                <span>Page {meta.page} of {meta.totalPages}</span>
                <Button type="button" variant="outline" size="sm" disabled={page >= meta.totalPages} onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}>Next</Button>
              </div>
            )}
          </div>
        </>
      )}

      <Dialog open={!!inspecting} onOpenChange={(open) => { if (!open) setInspecting(null); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{inspecting?.title}</DialogTitle>
            <DialogDescription>Read-only batch details.</DialogDescription>
          </DialogHeader>
          {inspecting && (
            <div className="space-y-4">
              {inspecting.image ? (
                <div className="relative h-44 w-full overflow-hidden rounded-lg border border-border/60 bg-muted">
                  <Image src={inspecting.image} alt={inspecting.title} fill unoptimized className="object-cover" sizes="512px" />
                </div>
              ) : null}
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className={cn("font-medium", BATCH_STATUS_BADGE_CLASS[inspecting.status])}>
                  {BATCH_STATUS_LABELS[inspecting.status] ?? inspecting.status}
                </Badge>
                <Badge variant="outline">{inspecting.cropName}</Badge>
                {inspecting.category ? <Badge variant="outline">{inspecting.category}</Badge> : null}
              </div>
              <dl className="grid gap-3 rounded-lg border border-border/70 bg-muted/30 p-4 text-sm sm:grid-cols-2">
                <div><dt className="text-xs text-muted-foreground">Operator</dt><dd className="font-medium text-foreground">{inspecting.operatorName || "-"}</dd><dd className="text-xs text-muted-foreground">{inspecting.operatorEmail}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Farm</dt><dd className="font-medium text-foreground">{inspecting.farmName || "-"}</dd></div>
                <div><dt className="text-xs text-muted-foreground">District</dt><dd className="font-medium text-foreground">{inspecting.district || "-"}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Harvest date</dt><dd className="font-medium text-foreground">{formatDate(inspecting.harvestDate)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Total quantity</dt><dd className="font-medium text-foreground">{formatKg(inspecting.totalKg)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Available quantity</dt><dd className="font-medium text-foreground">{formatKg(inspecting.availableKg)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Price per kg</dt><dd className="font-medium text-foreground">{formatBdt(inspecting.pricePerKg)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Min order / Delivery</dt><dd className="font-medium text-foreground">{formatKg(inspecting.minOrderKg)} / {formatBdt(inspecting.deliveryCharge)}</dd></div>
                <div className="sm:col-span-2"><dt className="text-xs text-muted-foreground">Description</dt><dd className="text-foreground">{inspecting.description || "-"}</dd></div>
                <div className="sm:col-span-2"><dt className="text-xs text-muted-foreground">Created</dt><dd className="text-foreground">{formatDate(inspecting.createdAt)}</dd></div>
              </dl>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setInspecting(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
