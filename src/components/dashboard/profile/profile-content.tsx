"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BadgeCheck,
  Clock3,
  Loader2,
  RefreshCw,
  Save,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch, ApiAuthError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { AppRole, SessionUser } from "@/lib/auth-user";
import { BD_DISTRICTS } from "@/lib/bd-districts";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  ADMIN_NAV_ITEMS,
  DashboardShell,
  OPERATOR_NAV_ITEMS,
  USER_NAV_ITEMS,
} from "@/components/dashboard/dashboard-shell";

type Profile = {
  name: string;
  email: string;
  image: string | null;
  role: AppRole;
  phone: string;
  district: string;
  address: string;
  farmName: string;
  isVerified: boolean;
};

type FormValues = {
  name: string;
  phone: string;
  district: string;
  address: string;
  farmName: string;
};

type FieldErrors = Partial<Record<keyof FormValues, string>>;

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; profile: Profile };

const ROLE_LABEL: Record<AppRole, string> = {
  user: "Buyer",
  operator: "Operator",
  admin: "Admin",
};

const NAV_BY_ROLE = {
  user: USER_NAV_ITEMS,
  operator: OPERATOR_NAV_ITEMS,
  admin: ADMIN_NAV_ITEMS,
} as const;

function normalizeProfile(raw: unknown): Profile {
  const doc = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const role: AppRole =
    doc.role === "operator" || doc.role === "admin" ? doc.role : "user";
  return {
    name: typeof doc.name === "string" ? doc.name : "",
    email: typeof doc.email === "string" ? doc.email : "",
    image: typeof doc.image === "string" && doc.image ? doc.image : null,
    role,
    phone: typeof doc.phone === "string" ? doc.phone : "",
    district: typeof doc.district === "string" ? doc.district : "",
    address: typeof doc.address === "string" ? doc.address : "",
    farmName: typeof doc.farmName === "string" ? doc.farmName : "",
    isVerified: doc.isVerified === true,
  };
}

function toForm(profile: Profile): FormValues {
  return {
    name: profile.name,
    phone: profile.phone,
    district: profile.district,
    address: profile.address,
    farmName: profile.farmName,
  };
}

function initials(name: string, email: string): string {
  const source = name.trim() || email.trim();
  return source.charAt(0).toUpperCase() || "U";
}

function validateForm(values: FormValues, isOperator: boolean): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.name.trim()) errors.name = "Full name is required.";
  else if (values.name.trim().length > 120) {
    errors.name = "Name must be 120 characters or fewer.";
  }
  if (values.phone.trim().length > 30) {
    errors.phone = "Phone must be 30 characters or fewer.";
  }
  if (values.district.trim().length > 80) {
    errors.district = "District must be 80 characters or fewer.";
  }
  if (values.address.trim().length > 300) {
    errors.address = "Address must be 300 characters or fewer.";
  }
  if (isOperator && values.farmName.trim().length > 120) {
    errors.farmName = "Farm name must be 120 characters or fewer.";
  }
  return errors;
}

export function ProfileContent({ user }: { user: SessionUser }) {
  const router = useRouter();
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<{ key: number; state: LoadState }>({
    key: -1,
    state: { status: "loading" },
  });
  const [form, setForm] = useState<FormValues>(() => ({
    name: user.name,
    phone: user.phone,
    district: user.district,
    address: user.address,
    farmName: user.farmName,
  }));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  const state: LoadState = useMemo(
    () => (result.key === reloadKey ? result.state : { status: "loading" }),
    [result, reloadKey],
  );
  const profile = state.status === "ready" ? state.profile : null;
  const isOperator = (profile?.role ?? user.role) === "operator";

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      try {
        const res = await apiFetch("/api/auth/me", {
          signal: controller.signal,
        });
        if (res.status === 401) {
          throw new ApiAuthError("SESSION_EXPIRED");
        }
        const payload: unknown = await res.json().catch(() => null);
        if (!res.ok) {
          const message =
            payload && typeof payload === "object" && "message" in payload
              ? String((payload as { message?: unknown }).message)
              : "Could not load your profile right now.";
          throw new Error(message);
        }
        const loaded = normalizeProfile(payload);
        if (cancelled) return;
        setResult({ key: reloadKey, state: { status: "ready", profile: loaded } });
        setForm(toForm(loaded));
        setErrors({});
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiAuthError) {
          toast.error(err.message);
          router.replace("/login?redirect=/dashboard/profile");
          return;
        }
        setResult({
          key: reloadKey,
          state: {
            status: "error",
            message:
              err instanceof Error
                ? err.message
                : "Could not load your profile right now.",
          },
        });
      }
    }

    void load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [reloadKey, router]);

  const updateField = useCallback(
    (field: keyof FormValues, value: string) => {
      setForm((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => {
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      });
    },
    [],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingRef.current || !profile) return;

    const nextErrors = validateForm(form, isOperator);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please correct the highlighted fields.");
      return;
    }

    const patch: Record<string, string> = {};
    const fields: Array<keyof FormValues> = isOperator
      ? ["name", "phone", "district", "address", "farmName"]
      : ["name", "phone", "district", "address"];
    for (const field of fields) {
      const trimmed = form[field].trim();
      if (trimmed !== profile[field]) patch[field] = trimmed;
    }
    if (Object.keys(patch).length === 0) {
      toast.info("No changes to save.");
      return;
    }

    savingRef.current = true;
    setSaving(true);
    try {
      const res = await apiFetch("/api/auth/me", {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      if (res.status === 401) {
        throw new ApiAuthError("SESSION_EXPIRED");
      }
      const payload: unknown = await res.json().catch(() => null);
      if (!res.ok) {
        const message =
          payload && typeof payload === "object" && "message" in payload
            ? String((payload as { message?: unknown }).message)
            : "Could not update your profile right now.";
        toast.error(message);
        return; // Preserve entered values.
      }

      const updated = normalizeProfile(payload);
      setResult({ key: reloadKey, state: { status: "ready", profile: updated } });
      setForm(toForm(updated));
      setErrors({});

      // Keep Better Auth's session user (navbar + dashboard top bar) in sync.
      const sessionPatch: Record<string, string> = {
        name: updated.name,
        phone: updated.phone,
        district: updated.district,
        address: updated.address,
      };
      if (updated.role === "operator") sessionPatch.farmName = updated.farmName;
      await authClient.updateUser(sessionPatch).catch(() => undefined);

      toast.success("Profile updated successfully.");
    } catch (err) {
      if (err instanceof ApiAuthError) {
        toast.error(err.message);
        router.replace("/login?redirect=/dashboard/profile");
        return;
      }
      toast.error("Couldn't reach the KrishiHaat server. Please try again.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  const avatarImage = profile?.image || user.image;
  const displayName = profile?.name || user.name;
  const displayEmail = profile?.email || user.email;
  const displayRole = profile?.role ?? user.role;
  const displayVerified = profile?.isVerified ?? user.isVerified;

  return (
    <DashboardShell
      user={user}
      navItems={NAV_BY_ROLE[user.role]}
      title="Profile"
      subtitle="Manage your account information"
    >
      {state.status === "loading" ? (
        <div className="space-y-6">
          <Skeleton className="h-40 w-full rounded-2xl" />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <Skeleton className="h-[420px] w-full rounded-2xl" />
            <Skeleton className="h-64 w-full rounded-2xl" />
          </div>
        </div>
      ) : state.status === "error" ? (
        <Card className="border-destructive/30">
          <CardContent className="flex flex-col items-center gap-4 px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="size-7" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold text-foreground">
              Couldn&apos;t load your profile
            </h2>
            <p className="max-w-md text-sm text-muted-foreground">
              {state.message}
            </p>
            <Button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : !profile ? null : (
        <div className="space-y-6">
          {/* Profile header */}
          <Card className="border-border/80 shadow-sm">
            <CardContent className="flex flex-col gap-5 px-5 py-6 sm:flex-row sm:items-center sm:px-6">
              <Avatar className="size-20 shrink-0 border border-border">
                {avatarImage ? (
                  <AvatarImage src={avatarImage} alt={displayName || "Profile avatar"} />
                ) : null}
                <AvatarFallback className="bg-primary/10 text-2xl font-semibold text-primary">
                  {initials(displayName, displayEmail)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="truncate text-2xl font-bold tracking-tight text-foreground">
                    {displayName || "KrishiHaat user"}
                  </h1>
                  <Badge variant="secondary">{ROLE_LABEL[displayRole]}</Badge>
                  {displayRole === "operator" ? (
                    displayVerified ? (
                      <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <BadgeCheck className="mr-1 size-3.5" aria-hidden="true" />
                        Verified operator
                      </Badge>
                    ) : (
                      <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                        <Clock3 className="mr-1 size-3.5" aria-hidden="true" />
                        Pending verification
                      </Badge>
                    )
                  ) : null}
                </div>
                <p className="truncate text-sm text-muted-foreground">
                  {displayEmail}
                </p>
                {displayRole === "operator" && profile?.farmName ? (
                  <p className="text-xs text-muted-foreground">
                    Farm / group:{" "}
                    <span className="font-medium text-foreground">
                      {profile.farmName}
                    </span>
                  </p>
                ) : null}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
            {/* Editable form */}
            <Card className="border-border/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Personal information</CardTitle>
                <CardDescription>
                  Update the details buyers and operators see on your account.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-name">Full name</Label>
                    <Input
                      id="profile-name"
                      name="name"
                      autoComplete="name"
                      required
                      maxLength={120}
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      aria-invalid={errors.name ? true : undefined}
                      aria-describedby={errors.name ? "profile-name-error" : undefined}
                    />
                    {errors.name ? (
                      <p id="profile-name-error" className="text-xs text-destructive">
                        {errors.name}
                      </p>
                    ) : null}
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="profile-phone">Phone number</Label>
                      <Input
                        id="profile-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        maxLength={30}
                        placeholder="01700000000"
                        value={form.phone}
                        onChange={(e) => updateField("phone", e.target.value)}
                        aria-invalid={errors.phone ? true : undefined}
                        aria-describedby={errors.phone ? "profile-phone-error" : undefined}
                      />
                      {errors.phone ? (
                        <p id="profile-phone-error" className="text-xs text-destructive">
                          {errors.phone}
                        </p>
                      ) : null}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="profile-district">District</Label>
                      <Input
                        id="profile-district"
                        name="district"
                        list="profile-district-options"
                        autoComplete="address-level2"
                        maxLength={80}
                        placeholder="e.g., Rajshahi"
                        value={form.district}
                        onChange={(e) => updateField("district", e.target.value)}
                        aria-invalid={errors.district ? true : undefined}
                        aria-describedby={errors.district ? "profile-district-error" : undefined}
                      />
                      <datalist id="profile-district-options">
                        {BD_DISTRICTS.map((district) => (
                          <option key={district} value={district} />
                        ))}
                      </datalist>
                      {errors.district ? (
                        <p id="profile-district-error" className="text-xs text-destructive">
                          {errors.district}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="profile-address">Full address</Label>
                    <Textarea
                      id="profile-address"
                      name="address"
                      autoComplete="street-address"
                      maxLength={300}
                      rows={3}
                      placeholder="House, road, area and city"
                      value={form.address}
                      onChange={(e) => updateField("address", e.target.value)}
                      aria-invalid={errors.address ? true : undefined}
                      aria-describedby={errors.address ? "profile-address-error" : undefined}
                    />
                    {errors.address ? (
                      <p id="profile-address-error" className="text-xs text-destructive">
                        {errors.address}
                      </p>
                    ) : null}
                  </div>

                  {isOperator ? (
                    <div className="space-y-1.5">
                      <Label htmlFor="profile-farm-name">Farm / group name</Label>
                      <Input
                        id="profile-farm-name"
                        name="farmName"
                        maxLength={120}
                        placeholder="e.g., Barind Mango Growers"
                        value={form.farmName}
                        onChange={(e) => updateField("farmName", e.target.value)}
                        aria-invalid={errors.farmName ? true : undefined}
                        aria-describedby={errors.farmName ? "profile-farm-name-error" : undefined}
                      />
                      {errors.farmName ? (
                        <p id="profile-farm-name-error" className="text-xs text-destructive">
                          {errors.farmName}
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  <Separator />

                  <div className="flex items-center justify-end gap-3">
                    <Button type="submit" disabled={saving}>
                      {saving ? (
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Save className="size-4" aria-hidden="true" />
                      )}
                      {saving ? "Saving…" : "Save changes"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Read-only account information */}
            <Card className="border-border/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Account information</CardTitle>
                <CardDescription>
                  Managed by KrishiHaat — read-only.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">Email</p>
                  <p className="break-all font-medium text-foreground">
                    {profile.email}
                  </p>
                </div>
                <Separator />
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">Role</p>
                  <p className="flex items-center gap-1.5 font-medium text-foreground">
                    <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
                    {ROLE_LABEL[profile.role]}
                  </p>
                </div>
                {profile.role === "operator" ? (
                  <>
                    <Separator />
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">
                        Verification status
                      </p>
                      <p className="font-medium text-foreground">
                        {profile.isVerified
                          ? "Verified by admin"
                          : "Waiting for admin verification"}
                      </p>
                    </div>
                  </>
                ) : null}
                <Separator />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Email, role and verification status cannot be changed from your
                  profile. Profile photo changes are managed through your connected
                  account.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
