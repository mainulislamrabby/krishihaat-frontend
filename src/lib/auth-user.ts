/**
 * Isomorphic helpers shared by the server (session lookups, OAuth redirect
 * resolution) and the client (navbar, auth forms).
 *
 * Better Auth's `user` collection IS the application's users collection â€”
 * these helpers only normalise the shape of the user objects it returns.
 */

export type AppRole = "user" | "operator" | "admin";

/** Normalised user object as returned by Better Auth (with our extra fields). */
export type SessionUser = {
  id: string;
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

/** Role-specific landing pages. Real dashboards arrive in a later task. */
export const ROLE_DASHBOARD_HREF: Record<AppRole, string> = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

/**
 * Safely normalise an unknown object (e.g. `session?.user` from
 * `authClient.useSession()`, whose type does not include our additional
 * fields) into a `SessionUser`. Returns `null` when the value is not a user.
 */
export function toSessionUser(raw: unknown): SessionUser | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  if (typeof record.id !== "string" || typeof record.email !== "string") {
    return null;
  }
  const role: AppRole =
    record.role === "operator" || record.role === "admin"
      ? record.role
      : "user";
  return {
    id: record.id,
    email: record.email,
    name: typeof record.name === "string" ? record.name : "",
    image: typeof record.image === "string" ? record.image : null,
    role,
    phone: typeof record.phone === "string" ? record.phone : "",
    district: typeof record.district === "string" ? record.district : "",
    address: typeof record.address === "string" ? record.address : "",
    farmName: typeof record.farmName === "string" ? record.farmName : "",
    isVerified: record.isVerified === true,
  };
}

/**
 * Returns `path` only when it is a safe same-site path (must start with a
 * single `/`), otherwise `null`. Prevents open redirects via `?redirect=`.
 */
export function safeInternalPath(
  path: string | null | undefined,
): string | null {
  if (!path) return null;
  if (!path.startsWith("/") || path.startsWith("//")) return null;
  if (path.startsWith("/api")) return null;
  return path;
}

/** Intended page (from `?redirect=`) when safe, otherwise the role dashboard. */
export function resolvePostAuthTarget(
  intended: string | null | undefined,
  role: AppRole = "user",
): string {
  return safeInternalPath(intended) ?? ROLE_DASHBOARD_HREF[role];
}


