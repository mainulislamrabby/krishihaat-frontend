/**
 * Shared password policy for KrishiHaat accounts.
 *
 * Used by BOTH the client-side registration form (inline field feedback) and
 * the server-side Better Auth configuration (authoritative enforcement inside
 * the password hashing step), so the two can never drift apart.
 */

export const PASSWORD_MIN_LENGTH = 6;

/**
 * Returns a human-readable problem description, or `undefined` when the
 * password satisfies the policy: at least 6 characters, at least one
 * uppercase letter and at least one lowercase letter.
 */
export function passwordComplexityError(password: string): string | undefined {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters long.`;
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must include at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must include at least one lowercase letter.";
  }
  return undefined;
}
