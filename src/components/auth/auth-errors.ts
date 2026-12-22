/**
 * Friendly copy for Better Auth API errors surfaced by the login and
 * registration forms. Unknown codes fall back to a safe generic message so
 * internal details are never leaked to the UI.
 */

type AuthErrorLike = {
  code?: string;
  message?: string;
  status?: number;
};

function asAuthError(error: unknown): AuthErrorLike | null {
  if (error && typeof error === "object") return error as AuthErrorLike;
  return null;
}

const REGISTER_MESSAGES: Record<string, string> = {
  USER_ALREADY_EXISTS:
    "An account with this email already exists. Try logging in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with this email already exists. Try logging in instead.",
  PASSWORD_TOO_SHORT: "Password must be at least 6 characters long.",
  REGISTRATION_ROLE_NOT_ALLOWED:
    "Public registration only allows Buyer or Operator accounts.",
  PHONE_REQUIRED: "A phone number is required to register.",
  DISTRICT_REQUIRED: "A district is required to register.",
  FARM_NAME_REQUIRED:
    "A farm or group name is required for operator accounts.",
  OAUTH_DEFAULT_ROLE_ONLY:
    "Social sign-in accounts start with the default role.",
};

const LOGIN_MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD:
    "Incorrect email or password. Please try again.",
  INVALID_PASSWORD: "Incorrect email or password. Please try again.",
  EMAIL_NOT_VERIFIED:
    "Please verify your email address before signing in.",
};

/** Error copy for the registration form. */
export function registerErrorMessage(error: unknown): string {
  const authError = asAuthError(error);
  if (authError) {
    // Password policy failures carry a precise server-side message.
    if (authError.code === "INVALID_PASSWORD" && authError.message) {
      return authError.message;
    }
    const known = authError.code
      ? REGISTER_MESSAGES[authError.code]
      : undefined;
    if (known) return known;
    if (authError.code === "validation_source_missing") {
      return "Registration was rejected. Please try again.";
    }
  }
  return "Something went wrong while creating your account. Please try again.";
}

/** Error copy for the login form. */
export function loginErrorMessage(error: unknown): string {
  const authError = asAuthError(error);
  if (authError) {
    const known = authError.code
      ? LOGIN_MESSAGES[authError.code]
      : undefined;
    if (known) return known;
    // Server-provided messages for known auth failures (e.g. generic
    // duplicate responses) are safe to show; otherwise fall back.
    if (authError.status === 401 && authError.message) {
      return "Incorrect email or password. Please try again.";
    }
  }
  return "We couldn't sign you in right now. Please try again.";
}
