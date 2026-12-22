import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";
import { hashPassword } from "better-auth/crypto";
import { APIError } from "better-auth/api";
import { jwt } from "better-auth/plugins/jwt";
import { passwordComplexityError } from "@/lib/password-policy";

/**
 * Better Auth server configuration.
 *
 * MongoDB note: Better Auth's `user` collection IS the application's users
 * collection — no second users table or Mongoose users model exists anywhere.
 *
 * Environment (see `.env.example`, never commit the real `.env`):
 * - `MONGO_URL`                MongoDB connection string (Atlas)
 * - `BETTER_AUTH_SECRET`       session/JWT signing secret
 * - `BETTER_AUTH_URL`          public base URL of this app
 * - `BETTER_AUTH_TRUSTED_ORIGINS`  comma-separated extra origins allowed to
 *                                call the auth API (dev servers, prod preview)
 * - `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`  Google OAuth credentials
 */
const client = new MongoClient(process.env.MONGO_URL as string);
const db = client.db("krishihaat");

/** Extra origins from env, e.g. `http://localhost:3001,https://example.com`. */
const envTrustedOrigins = (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

/**
 * Local dev origins are always trusted in development so the auth API works
 * whether the app is served from the dev server or a preview port, even when
 * `.env` was loaded before those origins were added.
 */
const developmentOrigins =
  process.env.NODE_ENV !== "production"
    ? ["http://localhost:3000", "http://localhost:3001"]
    : [];

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins: [...envTrustedOrigins, ...developmentOrigins],
  emailAndPassword: {
    enabled: true,
    // KrishiHaat policy: >= 6 chars, >= 1 uppercase, >= 1 lowercase.
    // The length floor is enforced here; the full policy is enforced in the
    // hash step below so every password-setting flow applies it.
    minPasswordLength: 6,
    password: {
      hash: async (password: string) => {
        const problem = passwordComplexityError(password);
        if (problem) {
          throw APIError.from("BAD_REQUEST", {
            code: "INVALID_PASSWORD",
            message: problem,
          });
        }
        return hashPassword(password);
      },
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  plugins: [
    /**
     * Official Better Auth JWT plugin.
     *
     * - `GET /api/auth/token` (session required) returns a signed JWT for
     *   authenticated API calls to the Express backend.
     * - `GET /api/auth/jwks` publishes the public verification keys.
     * - Signing keys are generated on first use and stored (encrypted) in
     *   the `jwks` collection of the same MongoDB database. The secret
     *   never leaves the server.
     * - `iss` / `aud` default to the origin of `baseURL`
     *   (`http://localhost:3000`), which the backend re-checks.
     */
    jwt({
      jwt: {
        // Explicit token lifetime: 15 minutes.
        expirationTime: "15m",
        /**
         * Claims placed in every token. Better Auth always adds `sub`
         * (the user id), `iat`, `exp`, `iss` and `aud` on top of this.
         * Role/verification claims here are informational only — the
         * backend re-reads them from the `user` collection on every
         * request instead of trusting the token.
         */
        definePayload: (session) => ({
          email: session.user.email,
          name: session.user.name,
          role: session.user.role ?? "user",
          district: session.user.district ?? "",
          isVerified: session.user.isVerified === true,
        }),
      },
    }),
  ],
  user: {
    /**
     * Extra fields stored on Better Auth's own `user` collection.
     * All default values are applied by Better Auth on create, including for
     * Google sign-ups (which receive no client-supplied role).
     */
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "user",
        input: true,
        returned: true,
      },
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
        returned: true,
      },
      district: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
        returned: true,
      },
      address: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
        returned: true,
      },
      farmName: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
        returned: true,
      },
      isVerified: {
        type: "boolean",
        required: false,
        defaultValue: false,
        // Never settable from a client payload — operators start unverified
        // and only an internal/admin flow can flip this later.
        input: false,
        returned: true,
      },
    },
    /**
     * Server-side registration gate. Runs for every user creation (email /
     * password AND Google) right before the record is written.
     *
     * - Public registration may only create `user` or `operator` accounts;
     *   `admin` can never be created through a public flow.
     * - Email / password sign-ups must supply phone + district, and operators
     *   must additionally supply a farm / group name.
     * - Google (OAuth) sign-ups always receive the default `user` role.
     */
    validateUserInfo: async ({ user, source }) => {
      if (source.action !== "create-user") return;
      const role =
        typeof user.role === "string" && user.role.length > 0
          ? user.role
          : "user";

      if (source.method === "email-password") {
        if (role !== "user" && role !== "operator") {
          return {
            error: "REGISTRATION_ROLE_NOT_ALLOWED",
            errorDescription:
              "Public registration only allows Buyer or Operator accounts.",
          };
        }
        if (!String(user.phone ?? "").trim()) {
          return {
            error: "PHONE_REQUIRED",
            errorDescription: "A phone number is required to register.",
          };
        }
        if (!String(user.district ?? "").trim()) {
          return {
            error: "DISTRICT_REQUIRED",
            errorDescription: "A district is required to register.",
          };
        }
        if (role === "operator" && !String(user.farmName ?? "").trim()) {
          return {
            error: "FARM_NAME_REQUIRED",
            errorDescription:
              "A farm or group name is required for operator accounts.",
          };
        }
        return;
      }

      if (source.method === "oauth" && role !== "user") {
        // Google sign-ups get the default `user` role from the field
        // defaults above; reject anything else as a defence in depth.
        return {
          error: "OAUTH_DEFAULT_ROLE_ONLY",
          errorDescription:
            "Social sign-in accounts start with the default role.",
        };
      }
    },
  },
});
