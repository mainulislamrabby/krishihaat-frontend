"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  ShoppingBasket,
  Store,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "cn";
import { authClient } from "@/lib/auth-client";
import {
  resolvePostAuthTarget,
  safeInternalPath,
  toSessionUser,
} from "@/lib/auth-user";
import { registerErrorMessage } from "./auth-errors";
import { FieldError } from "./field-error";
import { PasswordField } from "./password-field";
import {
  confirmPasswordError,
  emailError,
  newPasswordError,
  phoneError,
  requiredError,
  type FieldErrors,
} from "./validation";

const ACCOUNT_TYPES = [
  {
    value: "buyer",
    label: "Buyer",
    icon: ShoppingBasket,
    description: "Discover and pre-order harvest batches.",
  },
  {
    value: "operator",
    label: "Operator",
    icon: Store,
    description: "Publish and manage your harvest batches.",
  },
] as const;

type AccountType = (typeof ACCOUNT_TYPES)[number]["value"];

const IDS = {
  name: "register-name",
  nameError: "register-name-error",
  email: "register-email",
  emailError: "register-email-error",
  phone: "register-phone",
  phoneError: "register-phone-error",
  district: "register-district",
  districtError: "register-district-error",
  password: "register-password",
  passwordError: "register-password-error",
  confirm: "register-confirm-password",
  confirmError: "register-confirm-password-error",
  farmName: "register-farm-name",
  farmNameError: "register-farm-name-error",
  terms: "register-terms",
  termsError: "register-terms-error",
} as const;

const TERMS_ERROR = "You must accept the Terms and Conditions to continue.";

/** Read the safe `?redirect=` target (if any) from the current URL. */
function getIntendedPath(): string | null {
  if (typeof window === "undefined") return null;
  return safeInternalPath(
    new URLSearchParams(window.location.search).get("redirect"),
  );
}

/**
 * Registration form wired to Better Auth. Creates real accounts (Buyer or
 * Operator — never Admin) and routes the new user to their role dashboard.
 */
export function RegisterForm() {
  const router = useRouter();
  const [accountType, setAccountType] = useState<AccountType>("buyer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [farmName, setFarmName] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  // Already signed in? Leave /register for the right dashboard.
  const { data: session, isPending } = authClient.useSession();
  useEffect(() => {
    if (isPending || !session?.user) return;
    const user = toSessionUser(session.user);
    router.replace(resolvePostAuthTarget(getIntendedPath(), user?.role ?? "user"));
  }, [isPending, session, router]);

  /** Update an error while typing — only for fields that already show one. */
  function applyInputError(field: string, message: string | undefined) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  }

  /** Validate on blur — creates the error even if it wasn't shown before. */
  function applyBlurError(field: string, message: string | undefined) {
    setErrors((prev) => {
      const next = { ...prev };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  }

  function collectErrors(): FieldErrors {
    const checks: Array<[string, string | undefined]> = [
      ["name", requiredError(name, "Full name")],
      ["email", emailError(email)],
      ["phone", phoneError(phone)],
      ["district", requiredError(district, "District")],
      ["password", newPasswordError(password)],
      ["confirm", confirmPasswordError(password, confirm)],
      ...(accountType === "operator"
        ? ([["farmName", requiredError(farmName, "Farm or group name")]] as Array<
            [string, string | undefined]
          >)
        : []),
      ["terms", terms ? undefined : TERMS_ERROR],
    ];
    const next: FieldErrors = {};
    for (const [field, message] of checks) {
      if (message) next[field] = message;
    }
    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = collectErrors();
    setErrors(nextErrors);

    const focusOrder: Array<[keyof FieldErrors, string]> = [
      ["name", IDS.name],
      ["email", IDS.email],
      ["phone", IDS.phone],
      ["district", IDS.district],
      ["password", IDS.password],
      ["confirm", IDS.confirm],
      ...(accountType === "operator"
        ? ([["farmName", IDS.farmName]] as Array<[keyof FieldErrors, string]>)
        : []),
      ["terms", IDS.terms],
    ];
    const firstInvalid = focusOrder.find(([field]) => nextErrors[field]);
    if (firstInvalid) {
      document.getElementById(firstInvalid[1])?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const body = {
        name: name.trim(),
        email: email.trim(),
        password,
        // Public registration maps to the two allowed roles only; "admin" is
        // rejected server-side as well.
        role: accountType === "operator" ? "operator" : "user",
        phone: phone.trim(),
        district: district.trim(),
        ...(accountType === "operator"
          ? { farmName: farmName.trim() }
          : {}),
      };
      const { data, error } = await authClient.signUp.email(body);

      if (error) {
        toast.error(registerErrorMessage(error));
        return;
      }

      const created = toSessionUser(data?.user);
      toast.success(
        `Account created! Welcome to KrishiHaat, ${created?.name || "farmer friend"}.`,
      );
      router.push(resolvePostAuthTarget(getIntendedPath(), created?.role ?? "user"));
    } catch {
      toast.error(
        "Something went wrong while creating your account. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
      {/* Account type — buyers vs. operators (no Admin option in public signup). */}
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-foreground">
          Account type
        </legend>
        <p
          id="register-account-type-hint"
          className="text-xs leading-relaxed text-muted-foreground"
        >
          Choose how you&apos;ll use KrishiHaat. Admin accounts are not available
          through public registration.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {ACCOUNT_TYPES.map((type) => {
            const selected = accountType === type.value;
            return (
              <label
                key={type.value}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors outline-none",
                  "has-focus-visible:ring-2 has-focus-visible:ring-ring/60",
                  selected
                    ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                    : "border-border bg-background hover:border-primary/40 hover:bg-muted/50",
                )}
              >
                <input
                  type="radio"
                  name="accountType"
                  value={type.value}
                  checked={selected}
                  onChange={() => {
                    setAccountType(type.value);
                    // Farm/group name only applies to operator accounts.
                    if (type.value !== "operator") {
                      setErrors((prev) => {
                        if (!prev.farmName) return prev;
                        const next = { ...prev };
                        delete next.farmName;
                        return next;
                      });
                    }
                  }}
                  className="sr-only"
                  aria-describedby="register-account-type-hint"
                />
                <span
                  className={cn(
                    "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
                    selected
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground/70",
                  )}
                >
                  <type.icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                    {type.label}
                    {selected && (
                      <CheckCircle2
                        className="size-3.5 text-primary"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                    {type.description}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="space-y-1.5">
        <label htmlFor={IDS.name} className="text-sm font-medium text-foreground">
          Full name
        </label>
        <Input
          id={IDS.name}
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Your full name"
          required
          value={name}
          onChange={(event) => {
            const value = event.target.value;
            setName(value);
            applyInputError("name", requiredError(value, "Full name"));
          }}
          onBlur={() => applyBlurError("name", requiredError(name, "Full name"))}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? IDS.nameError : undefined}
          className="h-11 text-base md:text-sm"
        />
        <FieldError id={IDS.nameError} message={errors.name} />
      </div>

      <div className="space-y-1.5">
        <label htmlFor={IDS.email} className="text-sm font-medium text-foreground">
          Email address
        </label>
        <Input
          id={IDS.email}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          value={email}
          onChange={(event) => {
            const value = event.target.value;
            setEmail(value);
            applyInputError("email", emailError(value));
          }}
          onBlur={() => applyBlurError("email", emailError(email))}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? IDS.emailError : undefined}
          className="h-11 text-base md:text-sm"
        />
        <FieldError id={IDS.emailError} message={errors.email} />
      </div>

      <div className="space-y-1.5">
        <label htmlFor={IDS.phone} className="text-sm font-medium text-foreground">
          Phone number
        </label>
        <Input
          id={IDS.phone}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+880 1XXXXXXXXX"
          required
          value={phone}
          onChange={(event) => {
            const value = event.target.value;
            setPhone(value);
            applyInputError("phone", phoneError(value));
          }}
          onBlur={() => applyBlurError("phone", phoneError(phone))}
          aria-invalid={errors.phone ? true : undefined}
          aria-describedby={errors.phone ? IDS.phoneError : undefined}
          className="h-11 text-base md:text-sm"
        />
        <FieldError id={IDS.phoneError} message={errors.phone} />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={IDS.district}
          className="text-sm font-medium text-foreground"
        >
          District
        </label>
        <Input
          id={IDS.district}
          name="district"
          type="text"
          autoComplete="address-level2"
          placeholder="e.g., Dinajpur"
          required
          value={district}
          onChange={(event) => {
            const value = event.target.value;
            setDistrict(value);
            applyInputError("district", requiredError(value, "District"));
          }}
          onBlur={() =>
            applyBlurError("district", requiredError(district, "District"))
          }
          aria-invalid={errors.district ? true : undefined}
          aria-describedby={errors.district ? IDS.districtError : undefined}
          className="h-11 text-base md:text-sm"
        />
        <FieldError id={IDS.districtError} message={errors.district} />
      </div>

      <PasswordField
        id={IDS.password}
        label="Password"
        value={password}
        onChange={(value) => {
          setPassword(value);
          applyInputError("password", newPasswordError(value));
        }}
        onBlur={() => applyBlurError("password", newPasswordError(password))}
        autoComplete="new-password"
        placeholder="6+ chars, upper & lowercase"
        errorId={IDS.passwordError}
        error={errors.password}
      />

      <PasswordField
        id={IDS.confirm}
        label="Confirm password"
        value={confirm}
        onChange={(value) => {
          setConfirm(value);
          applyInputError("confirm", confirmPasswordError(password, value));
        }}
        onBlur={() =>
          applyBlurError("confirm", confirmPasswordError(password, confirm))
        }
        autoComplete="new-password"
        placeholder="Re-enter your password"
        errorId={IDS.confirmError}
        error={errors.confirm}
      />

      {/* Farm / group name — only for operator accounts. */}
      {accountType === "operator" && (
        <div className="space-y-1.5">
          <label
            htmlFor={IDS.farmName}
            className="text-sm font-medium text-foreground"
          >
            Farm or group name
          </label>
          <Input
            id={IDS.farmName}
            name="farmName"
            type="text"
            autoComplete="organization"
            placeholder="e.g., Green Valley Farm"
            required
            value={farmName}
            onChange={(event) => {
              const value = event.target.value;
              setFarmName(value);
              applyInputError(
                "farmName",
                requiredError(value, "Farm or group name"),
              );
            }}
            onBlur={() =>
              applyBlurError(
                "farmName",
                requiredError(farmName, "Farm or group name"),
              )
            }
            aria-invalid={errors.farmName ? true : undefined}
            aria-describedby={errors.farmName ? IDS.farmNameError : undefined}
            className="h-11 text-base md:text-sm"
          />
          <FieldError id={IDS.farmNameError} message={errors.farmName} />
        </div>
      )}

      <div className="space-y-1.5">
        <div className="flex items-start gap-2.5">
          <Checkbox
            id={IDS.terms}
            checked={terms}
            onCheckedChange={(checked) => {
              setTerms(checked);
              applyInputError("terms", checked ? undefined : TERMS_ERROR);
            }}
            aria-invalid={errors.terms ? true : undefined}
            aria-describedby={errors.terms ? IDS.termsError : undefined}
            className="mt-0.5"
          />
          <Label
            htmlFor={IDS.terms}
            className="cursor-pointer leading-relaxed text-foreground/85"
          >
            I agree to the{" "}
            {/* Placeholder only — real terms content is out of scope. */}
            <a
              href="#"
              className="rounded-md font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Terms and Conditions
            </a>
          </Label>
        </div>
        <FieldError id={IDS.termsError} message={errors.terms} />
      </div>

      <Button
        type="submit"
        size="lg"
        className="h-11 w-full text-base"
        disabled={submitting}
      >
        {submitting ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Creating your account…
          </>
        ) : (
          <>
            Create account
            <ArrowRight aria-hidden="true" />
          </>
        )}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="rounded-md font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
