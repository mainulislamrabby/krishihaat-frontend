"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  BadgeCheck,
  Loader2,
  RefreshCw,
  Search,
  ShieldAlert,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch, ApiAuthError } from "@/lib/api";
import { formatDate } from "@/lib/dashboard";
import {
  USER_ROLE_BADGE_CLASS,
  USER_ROLE_LABELS,
  type AdminUserRecord,
  type AdminUsersResponse,
  type AdminUserRole,
} from "@/lib/dashboard-admin";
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
  | { status: "ready"; users: AdminUserRecord[] };

function roleBadge(user: AdminUserRecord) {
  if (user.role === "operator") {
    return user.isVerified ? "Verified operator" : "Unverified operator";
  }
  return USER_ROLE_LABELS[user.role];
}

function roleBadgeClass(user: AdminUserRecord): string {
  if (user.role === "operator" && !user.isVerified) {
    return "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300";
  }
  return USER_ROLE_BADGE_CLASS[user.role];
}

export function AdminUsers({ adminId }: { adminId: string }) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<AdminUserRole | "all">("all");
  const [verificationFilter, setVerificationFilter] = useState<"all" | "verified" | "unverified">("all");

  const [verifyTarget, setVerifyTarget] = useState<{ user: AdminUserRecord; next: boolean } | null>(null);
  const [verifyBusy, setVerifyBusy] = useState(false);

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
        if (roleFilter !== "all") params.set("role", roleFilter);
        if (verificationFilter !== "all") params.set("verification", verificationFilter);
        if (debouncedSearch) params.set("search", debouncedSearch);
        const res = await apiFetch(`/api/admin/users?${params.toString()}`, { method: "GET", cache: "no-store" });
        const payload = (await res.json().catch(() => null)) as AdminUsersResponse & { message?: string } | null;
        if (!res.ok || !Array.isArray(payload?.users)) {
          throw new Error(payload?.message || "Couldn't load users.");
        }
        if (cancelled) return;
        setMeta(payload!.meta);
        setState({ status: "ready", users: payload!.users });
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiAuthError) {
          setState({ status: "error", message: err.message || "Your session expired. Please log in again." });
          return;
        }
        setState({ status: "error", message: err instanceof Error ? err.message : "Couldn't load users." });
      }
    }
    load();
    return () => { cancelled = true; };
  }, [page, roleFilter, verificationFilter, debouncedSearch, reloadKey]);

  async function confirmVerification() {
    if (!verifyTarget) return;
    setVerifyBusy(true);
    try {
      const res = await apiFetch(`/api/admin/users/${verifyTarget.user.id}/verify`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isVerified: verifyTarget.next }),
      });
      const payload = (await res.json().catch(() => null)) as { user?: AdminUserRecord; message?: string } | null;
      if (!res.ok) throw new Error(payload?.message || "Couldn't update operator verification.");
      toast.success(
        verifyTarget.next
          ? `${verifyTarget.user.name || verifyTarget.user.email} is now verified.`
          : `Verification revoked for ${verifyTarget.user.name || verifyTarget.user.email}.`,
      );
      setVerifyTarget(null);
      setReloadKey((k) => k + 1);
    } catch (err) {
      if (err instanceof ApiAuthError) {
        toast.error(err.message);
        return;
      }
      toast.error(err instanceof Error ? err.message : "Couldn't update operator verification.");
    } finally {
      setVerifyBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">User Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review registered accounts and manage operator verification from the existing auth user records.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => setReloadKey((k) => k + 1)} disabled={state.status === "loading"}>
          <RefreshCw className={cn("size-4", state.status === "loading" && "animate-spin")} aria-hidden="true" /> Refresh
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone, district..."
            className="pl-9"
            aria-label="Search users"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="user-role-filter" className="sr-only">Role filter</Label>
          <Select value={roleFilter} onValueChange={(v) => { setRoleFilter(v as AdminUserRole | "all"); setPage(1); }}>
            <SelectTrigger id="user-role-filter" className="w-full"><SelectValue placeholder="Filter by role" /></SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">All roles</SelectItem>
                <SelectItem value="user">Buyers</SelectItem>
                <SelectItem value="operator">Operators</SelectItem>
                <SelectItem value="admin">Admins</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="user-verification-filter" className="sr-only">Verification filter</Label>
          <Select value={verificationFilter} onValueChange={(v) => { setVerificationFilter(v as "all" | "verified" | "unverified"); setPage(1); }}>
            <SelectTrigger id="user-verification-filter" className="w-full"><SelectValue placeholder="Filter by verification" /></SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">Any verification</SelectItem>
                <SelectItem value="verified">Verified operators</SelectItem>
                <SelectItem value="unverified">Unverified operators</SelectItem>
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
              <p className="font-medium text-foreground">Couldn&apos;t load users</p>
              <p className="mt-1 text-sm text-muted-foreground">{state.message}</p>
            </div>
            <Button type="button" variant="outline" onClick={() => setReloadKey((k) => k + 1)}>
              <RefreshCw className="size-4" aria-hidden="true" /> Try again
            </Button>
          </CardContent>
        </Card>
      ) : state.users.length === 0 ? (
        <Card className="border-dashed border-border/80">
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Users className="size-6" aria-hidden="true" />
            </span>
            <div>
              <p className="font-medium text-foreground">No matching accounts</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">Try adjusting your search or filters.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-xl border border-border/80 bg-card shadow-sm lg:block">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead>User</TableHead>
                  <TableHead>Role / Status</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>District</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.users.map((user) => {
                  const isSelf = user.id === adminId;
                  return (
                    <TableRow key={user.id}>
                      <TableCell>
                        <p className="max-w-[220px] truncate font-medium text-foreground">{user.name || "Unnamed user"}</p>
                        <p className="max-w-[240px] truncate text-xs text-muted-foreground">{user.email}</p>
                        {user.farmName ? <p className="text-xs text-muted-foreground">{user.farmName}</p> : null}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn("font-medium", roleBadgeClass(user))}>{roleBadge(user)}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{user.phone || "-"}</TableCell>
                      <TableCell className="text-muted-foreground">{user.district || "-"}</TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(user.createdAt ?? undefined)}</TableCell>
                      <TableCell className="text-right">
                        {user.role === "operator" ? (
                          isSelf ? (
                            <span className="text-xs text-muted-foreground">Current admin</span>
                          ) : (
                            <Button
                              type="button"
                              variant={user.isVerified ? "outline" : "default"}
                              size="sm"
                              onClick={() => setVerifyTarget({ user, next: !user.isVerified })}
                            >
                              {user.isVerified ? "Revoke verification" : "Verify operator"}
                            </Button>
                          )
                        ) : (
                          <span className="text-xs text-muted-foreground">No action</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          <div className="grid gap-4 lg:hidden">
            {state.users.map((user) => {
              const isSelf = user.id === adminId;
              return (
                <Card key={user.id} className="border-border/80 shadow-sm">
                  <CardContent className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">{user.name || "Unnamed user"}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      </div>
                      <Badge variant="outline" className={cn("shrink-0 font-medium", roleBadgeClass(user))}>{roleBadge(user)}</Badge>
                    </div>
                    <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                      <div><dt className="text-muted-foreground">Phone</dt><dd className="font-medium text-foreground">{user.phone || "-"}</dd></div>
                      <div><dt className="text-muted-foreground">District</dt><dd className="font-medium text-foreground">{user.district || "-"}</dd></div>
                      <div className="col-span-2"><dt className="text-muted-foreground">Registered</dt><dd className="font-medium text-foreground">{formatDate(user.createdAt ?? undefined)}</dd></div>
                      {user.farmName ? <div className="col-span-2"><dt className="text-muted-foreground">Farm</dt><dd className="font-medium text-foreground">{user.farmName}</dd></div> : null}
                    </dl>
                    {user.role === "operator" && !isSelf ? (
                      <Button
                        type="button"
                        variant={user.isVerified ? "outline" : "default"}
                        size="sm"
                        onClick={() => setVerifyTarget({ user, next: !user.isVerified })}
                      >
                        {user.isVerified ? "Revoke verification" : "Verify operator"}
                      </Button>
                    ) : null}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
            <p>{meta.total} account{meta.total === 1 ? "" : "s"}</p>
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

      <Dialog open={!!verifyTarget} onOpenChange={(open) => { if (!open && !verifyBusy) setVerifyTarget(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{verifyTarget?.next ? "Verify this operator?" : "Revoke operator verification?"}</DialogTitle>
            <DialogDescription>
              {verifyTarget?.next
                ? `Verifying ${verifyTarget.user.name || verifyTarget.user.email} allows them to create and manage their harvest batches. Their role remains operator.`
                : `Revoking verification for ${verifyTarget?.user.name || verifyTarget?.user.email} will prevent them from creating or managing batches until re-verified. Their account and data remain intact.`}
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2 rounded-lg border border-border/70 bg-muted/30 px-3 py-2 text-sm">
            {verifyTarget?.next ? <BadgeCheck className="size-4 text-primary" aria-hidden="true" /> : <ShieldAlert className="size-4 text-amber-600" aria-hidden="true" />}
            <span className="truncate font-medium text-foreground">{verifyTarget?.user.email}</span>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setVerifyTarget(null)} disabled={verifyBusy}>Go back</Button>
            <Button type="button" variant={verifyTarget?.next ? "default" : "destructive"} onClick={confirmVerification} disabled={verifyBusy}>
              {verifyBusy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              {verifyBusy ? "Updating..." : verifyTarget?.next ? "Verify operator" : "Revoke verification"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
