"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import {
  resolvePostAuthTarget,
  safeInternalPath,
  toSessionUser,
} from "@/lib/auth-user";
import { loginErrorMessage } from "./auth-errors";
import { FieldError } from "./field-error";
import { PasswordField } from "./password-field";
import { emailError, type FieldErrors } from "./validation";

const EMAIL_ID = "login-email";
const EMAIL_ERROR_ID = "login-email-error";
const PASSWORD_ID = "login-password";
const PASSWORD_ERROR_ID = "login-password-error";
const REMEMBER_ID = "login-remember";

/** Read the safe `?redirect=` target (if any) from the current URL. */
function getIntendedPath(): string | null {
  if (typeof window === "undefined") return null;
  return safeInternalPath(
    new URLSearchParams(window.location.search).get("redirect"),
  );
}

function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4.5 shrink-0"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29A11.86 11.86 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
      />
    </svg>
  );
}

/**
 * Sign-in form wired to Better Auth: email/password with "Remember me", plus
 * Google social sign-in. Successful sign-ins toast and route the user to the
 * page they originally wanted (or their role dashboard).
 */
export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Already signed in? Leave /login for the right dashboard.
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FieldErrors = {};
    const emailMsg = emailError(email);
    const passwordMsg = password ? undefined : "Password is required.";
    if (emailMsg) nextErrors.email = emailMsg;
    if (passwordMsg) nextErrors.password = passwordMsg;
    setErrors(nextErrors);

    const firstInvalidId = emailMsg
      ? EMAIL_ID
      : passwordMsg
        ? PASSWORD_ID
        : null;
    if (firstInvalidId) {
      document.getElementById(firstInvalidId)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await authClient.signIn.email({
        email: email.trim(),
        password,
        rememberMe: remember,
      });

      if (error) {
        toast.error(loginErrorMessage(error));
        return;
      }

      const signedIn = toSessionUser(data?.user);
      toast.success(`Welcome back, ${signedIn?.name || "friend"}!`);
      router.push(
        resolvePostAuthTarget(getIntendedPath(), signedIn?.role ?? "user"),
      );
    } catch {
      toast.error(
        "We couldn't sign you in right now. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setGoogleLoading(true);
    try {
      const intended = getIntendedPath();
      const callbackURL = `/auth/redirect?to=${encodeURIComponent(intended ?? "")}`;
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL,
      });
      // On success the client redirects to Google automatically; if that
      // navigation does not happen we fall through and re-enable the button.
      if (error) {
        toast.error(
          "Google sign-in is unavailable right now. Please try again.",
        );
      }
    } catch {
      toast.error(
        "Google sign-in is unavailable right now. Please try again.",
      );
    } finally {
      setGoogleLoading(false);
    }
  }

  const busy = submitting || googleLoading;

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

      <Button
        type="submit"
        size="lg"
        className="h-11 w-full text-base"
        disabled={busy}
      >
        {submitting ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Signing in…
          </>
        ) : (
          <>
            Log in
            <LogIn aria-hidden="true" />
          </>
        )}
      </Button>

      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          or
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <Button
        type="button"
        variant="outline"
        size="lg"
        className="h-11 w-full text-base"
        disabled={busy}
        onClick={handleGoogleSignIn}
      >
        {googleLoading ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Redirecting to Google…
          </>
        ) : (
          <>
            <GoogleIcon />
            Continue with Google
          </>
        )}
      </Button>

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
