"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Info, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "./field-error";
import { PasswordField } from "./password-field";
import { emailError, type FieldErrors } from "./validation";

const EMAIL_ID = "login-email";
const EMAIL_ERROR_ID = "login-email-error";
const PASSWORD_ID = "login-password";
const PASSWORD_ERROR_ID = "login-password-error";
const REMEMBER_ID = "login-remember";

const TERMS_STATUS =
  "Everything looks valid. Signing in is not connected yet — it will be wired to Better Auth in a later task.";

/**
 * Showcase sign-in form. Client-side validation only: the submit handler
 * never calls an API and never claims the user was authenticated.
 */
export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FieldErrors = {};
    const emailMsg = emailError(email);
    const passwordMsg = password ? undefined : "Password is required.";
    if (emailMsg) nextErrors.email = emailMsg;
    if (passwordMsg) nextErrors.password = passwordMsg;
    setErrors(nextErrors);
    setStatus(null);

    const firstInvalidId = emailMsg
      ? EMAIL_ID
      : passwordMsg
        ? PASSWORD_ID
        : null;
    if (firstInvalidId) {
      document.getElementById(firstInvalidId)?.focus();
      return;
    }
    // Valid form: honest local notice only — no API call, no fake sign-in.
    setStatus(TERMS_STATUS);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
      <div className="space-y-1.5">
        <label
          htmlFor={EMAIL_ID}
          className="text-sm font-medium text-foreground"
        >
          Email address
        </label>
        <Input
          id={EMAIL_ID}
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
          aria-describedby={errors.email ? EMAIL_ERROR_ID : undefined}
          className="h-11 text-base md:text-sm"
        />
        <FieldError id={EMAIL_ERROR_ID} message={errors.email} />
      </div>

      <PasswordField
        id={PASSWORD_ID}
        label="Password"
        value={password}
        onChange={(value) => {
          setPassword(value);
          applyInputError("password", value ? undefined : "Password is required.");
        }}
        onBlur={() =>
          applyBlurError("password", password ? undefined : "Password is required.")
        }
        autoComplete="current-password"
        placeholder="Enter your password"
        errorId={PASSWORD_ERROR_ID}
        error={errors.password}
      />

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex items-center gap-2.5">
          <Checkbox
            id={REMEMBER_ID}
            checked={remember}
            onCheckedChange={(checked) => setRemember(checked)}
          />
          <Label
            htmlFor={REMEMBER_ID}
            className="cursor-pointer text-sm text-foreground/80"
          >
            Remember me
          </Label>
        </div>
        {/* Placeholder only — password recovery is out of scope for this task. */}
        <a
          href="#"
          className="rounded-md text-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Forgot password?
        </a>
      </div>

      <Button type="submit" size="lg" className="h-11 w-full text-base">
        Log in
        <LogIn aria-hidden="true" />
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
        New to KrishiHaat?{" "}
        <Link
          href="/register"
          className="rounded-md font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
