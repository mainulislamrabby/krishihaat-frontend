/**
 * Pure client-side validators for the auth forms.
 *
 * These only power inline UI feedback — the authoritative checks live
 * server-side in Better Auth (`src/lib/auth.ts`), which enforces the exact
 * same password policy from `src/lib/password-policy.ts`.
 */

import { passwordComplexityError } from "@/lib/password-policy";

export type FieldErrors = Partial<Record<string, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Allows an optional +, digits plus common separators, 7–20 chars total. */
const PHONE_PATTERN = /^\+?[\d\s()-]{7,20}$/;

export function emailError(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Email is required.";
  if (!EMAIL_PATTERN.test(trimmed)) {
    return "Enter a valid email address, for example name@example.com.";
  }
  return undefined;
}

export function requiredError(value: string, label: string): string | undefined {
  return value.trim() ? undefined : `${label} is required.`;
}

/** Sign-in passwords only need to be present (no policy yet — backend owns that). */
export function passwordError(value: string): string | undefined {
  return value ? undefined : "Password is required.";
}

/** New-account passwords must satisfy the shared KrishiHaat password policy. */
export function newPasswordError(value: string): string | undefined {
  if (!value) return "Password is required.";
  return passwordComplexityError(value);
}

export function confirmPasswordError(
  password: string,
  confirm: string,
): string | undefined {
  if (!confirm) return "Please confirm your password.";
  if (confirm !== password) return "Passwords do not match.";
  return undefined;
}

export function phoneError(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Phone number is required.";
  const digits = trimmed.replace(/\D/g, "");
  if (!PHONE_PATTERN.test(trimmed) || digits.length < 7 || digits.length > 15) {
    return "Enter a valid phone number (7–15 digits).";
  }
  return undefined;
}
