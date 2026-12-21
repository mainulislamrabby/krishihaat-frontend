"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Info, ShoppingBasket, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "cn";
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
  password: "register-password",
  passwordError: "register-password-error",
  confirm: "register-confirm-password",
  confirmError: "register-confirm-password-error",
  terms: "register-terms",
  termsError: "register-terms-error",
} as const;

const VALID_STATUS =
  "Everything looks valid. Account creation is not connected yet — it will be wired to Better Auth in a later task.";

const TERMS_ERROR = "You must accept the Terms and Conditions to continue.";

/**
 * Showcase registration form. Client-side validation only: the submit handler
 * never calls an API and never creates an account.
 */
export function RegisterForm() {
  const [accountType, setAccountType] = useState<AccountType>("buyer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<string | null>(null);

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
      ["password", newPasswordError(password)],
      ["confirm", confirmPasswordError(password, confirm)],
      ["terms", terms ? undefined : TERMS_ERROR],
    ];
    const next: FieldErrors = {};
    for (const [field, message] of checks) {
      if (message) next[field] = message;
    }
    return next;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = collectErrors();
    setErrors(nextErrors);
    setStatus(null);

    const focusOrder: Array<[keyof FieldErrors, string]> = [
      ["name", IDS.name],
      ["email", IDS.email],
      ["phone", IDS.phone],
      ["password", IDS.password],
      ["confirm", IDS.confirm],
      ["terms", IDS.terms],
    ];
    const firstInvalid = focusOrder.find(([field]) => nextErrors[field]);
    if (firstInvalid) {
      document.getElementById(firstInvalid[1])?.focus();
      return;
    }
    // Valid form: honest local notice only — no API call, no fake account.
    setStatus(VALID_STATUS);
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
                  onChange={() => setAccountType(type.value)}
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
        placeholder="At least 8 characters"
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

      <Button type="submit" size="lg" className="h-11 w-full text-base">
        Create account
        <ArrowRight aria-hidden="true" />
      </Button>

      {status && (
        <p
          role="status"
          className="flex items-start gap-2 rounded-lg border border-border bg-muted/60 px-3.5 py-3 text-sm leading-relaxed text-foreground/85"
        >
          <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          {status}
        </p>
      )}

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
