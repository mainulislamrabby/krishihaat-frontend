# KrishiHaat

## Purpose

KrishiHaat is a farm-to-home harvest pre-order platform built for Bangladesh stakeholders. Farmers (Operators) publish upcoming harvest batches, and Buyers pre-order produce by the kilogram before harvest and pay online. An Admin manages the crop list, verifies operators, and monitors platform analytics. An AI feature powered by Google Gemini helps buyers and operators with platform-related questions.

## Live Website URL

Live URL: <ADD_DEPLOYED_FRONTEND_URL>

## Admin Credentials (for evaluation)

- Admin Email: <ADD_ADMIN_EMAIL>
- Admin Password: <ADD_ADMIN_PASSWORD>
- Verified Operator Email: <ADD_OPERATOR_EMAIL>
- Verified Operator Password: <ADD_OPERATOR_PASSWORD>
- Buyer/User Email: <ADD_USER_EMAIL>
- Buyer/User Password: <ADD_USER_PASSWORD>

> **Note:** These are submission-placeholders. Do not use real credentials in public repos. Verify on the deployed site before submitting.

## GitHub Repository Links

- Client (frontend): https://github.com/mainulislamrabby/krishihaat-frontend.git
- Server (backend): https://github.com/mainulislamrabby/krishihaat-backend.git

## Key Features

### Public (any visitor)

- Home page with hero banner, open-harvest-batches section (6 latest open batches), how-it-works (4 steps), and extra design section.
- Navbar: sticky, logo/brand, public items (Home, Harvest Batches, AI Assistant, About), mobile hamburger collapse, Login/Register for logged-out users.
- Footer: logo with tagline, quick links, crop categories, contact info, copyright year, new X social link.
- About / How it works page: 4-step flow (Choose a Harvest → Pre-order in kg → Pay Securely → Get It Delivered After Harvest).
- Browse harvest batches: responsive grid (3 cards/row desktop, 2 tablet, 1 mobile), open batches only, Sold Out badge for zero available kg.
- Batch details page: large image, title, crop name/category, description, district, harvest date, price per kg, min/available kg (progress bar), operator summary.
- AI Assistant (`/assistant` page): view suggested questions and send messages (logged-out visitors can view but must log in to send).
- Loading page skeleton and custom 404 Not Found page.

### Buyer (logged-in User)

- User dashboard: overview stats (Total Orders, Active Orders, Total kg Purchased, Total Spent BDT), My Orders table with filters, Payment History table.
- Pre-order flow: browse batches, view batch details, submit order form (name, email read-only; phone, delivery district, delivery address, quantity kg with live price summary). Server validates quantity (whole number, >= minOrderKg, <= availableKg), creates order as pending/unpaid, starts SSLCommerz payment.
- Payment flow: SSLCommerz sandbox integration (server initiates, buyer redirects to gateway page, success/fail/callback handling, payment validation, order confirmed/paid, batch availableKg decrement, payment record saved).
- Order status badge and payment badge colors; each order belongs to one batch; buyer sees only their own orders.

### Operator (logged-in, verified or pending)

- Operator dashboard: verification banner if not yet verified ("Your account is waiting for admin verification...); stats cards (Total Batches, Open Batches, Total Kg Sold, Total Revenue BDT) built with MongoDB aggregation.
- Add Batch: only for verified operators. Form: crop (active-crop dropdown), title, description, image, district, harvest date (future), total kg, price per kg, minimum order kg, delivery charge. Save with status open, availableKg = totalKg.
- My Batches: table of operator's batches with image, title, crop, harvest date, sold/total kg, price per kg, status badge. Edit (open only, totalKg cannot drop below sold kg). Delete (only when no confirmed orders).
- Status buttons: Mark Dispatched (open), Mark Delivered (dispatched), Cancel Batch (open, confirmation modal warns paid orders → refund_pending).
- View Orders for a batch: buyer list with name, phone, delivery district/address, kg, amount, order/payment status; summary at top (total orders, total kg sold, kg left, revenue).

### Admin (logged-in Admin)

- Admin dashboard overview: stats cards (Total Users, Total Operators with verification-waiting count, Total Batches, Total Revenue BDT), one aggregation chart (e.g., revenue by crop category or orders per month).
- Manage Crops: full CRUD table (image, name, category, season, status Active/Inactive). Add/Edit in modal. Activate/Deactivate. Delete only if no batch uses it.
- Manage Users: table of all users (photo, name, email, role, district, joined date, verification status for operators). Filter by role. Verify or Unverify operator.
- Manage Batches: read-only table of every batch with operator, crop, harvest date, sold/total kg, status, status filter.
- Manage Transactions: table of all payments records (tranId, buyer, operator, crop, amount, method, status, date) with status filter; total valid revenue above table.

### Payment

- SSLCommerz sandbox integration. Buyer pays full order amount in BDT.
- Client calls protected API (POST /api/orders); server validates rules, calculates totalAmount, saves order as pending/unpaid with unique tranId, calls SSLCommerz init API, returns GatewayPageURL, client redirects to it.
- On success callback: server validates payment via SSLCommerz Validation API (val_id, amount, tran_id match). Only if VALID: order becomes confirmed/paid, VALID record saved in payments, batch availableKg decremented, redirect to /payment/success.
- On fail/cancel: order marked failed, FAILED/CANCELLED record saved in payments, redirect to /payment/fail or /payment/cancel.
- Client pages: /payment/success (order details + My Orders button), /payment/fail and /payment/cancel (clear message + back-to-batch button).

### AI Harvest Assistant (Task 15)

- Backend-only Google Gemini via `POST /api/ai/chat`; frontend never calls Gemini and never receives API key or model.
- Authentication: `verifyToken` only (any authenticated role can use it). Logged-out visitors can view `/assistant` but cannot send messages; unauthenticated send shows login toast with redirect to `/login?redirect=/assistant`.
- Request: `{ messages: [{ role: "user" | "assistant", content: string }, ...] }` — 1–10 messages, last must be user, trimmed non-empty content <=2000 chars each, total <=10000 chars; strict zod rejects any extra props (no system instructions, no DB context).
- Response: `{ reply: string }` from Gemini.
- System instruction: fixed, server-side, tells model its KrishiHaat responsibilities and how to handle catalog context.
- Live catalog context: active crops (max 100, name/category/season/description truncated) + open batches (max 20, public listing fields only), server-fetched per request, read-only, no DB writes.
- Context failure degrades gracefully (marker "unavailable", model must not invent).
- No conversation persistence, no extra DB collection/model.
- Assistant answers platform/crop/batch/pre-order/delivery/storage questions; cannot place, modify, or cancel orders or access private user/order/payment data.
- Errors: controlled mapping (429→AI_RATE_LIMITED, 401/403→AI_AUTH_FAILED, other→AI_SERVICE_ERROR); missing config → 503 AI_NOT_CONFIGURED).
- Tests: automated AI chat tests use stubbed Gemini client; no real Gemini API calls, no production data touched.

### Tech Stack

| Area | Technology |
|---|---|
| Frontend | Next.js (App Router, 16.5.3), TypeScript, Tailwind CSS (4.3.3), shadcn/ui components, Hero UI/Daisy UI, Motion (framer-motion), sonner toasts, class-variance-authority, lucide-react, next-themes, tw-animate-css |
| Authentication & Authorization | BetterAuth, MongoDB Adapter, JWT with role-based authentication |
| Backend | Node.js, Express.js (TypeScript, modular pattern), MongoDB with Mongoose |
| Payment | SSLCommerz (LTS sandbox) |
| AI | Google Gemini API (backend only) |

### Packages Used

**Frontend (`krishihaat-frontend`) — actual deps from `package.json`:**

- `next` (16.5.3)
- `react` (19.3.1)
- `react-dom` (19.3.1)
- `typescript`
- `tailwindcss`
- `@tailwindcss/turbopack` (4.3.3)
- `@base-ui/react`
- `class-variance-authority`
- `cn`
- `lucide-react`
- `motion`
- `next-themes`
- `sonner`
- `tw-animate-css`
- `better-auth`
- `@better-auth/mongo-adapter`
- `mongodb`
- Dev: `eslint` (^10), `eslint-config-next` (16.5.3), `babel-plugin-react-compiler` (1.0.0), `@types/node` (^20), `@types/react` (^19), `@types/react-dom` (^19)

**Backend (`krishihaat-backend`) — actual deps from `package.json`:**

- `express` (^5.3.0)
- `cors` (^2.8.6)
- `dotenv` (^18.0.10)
- `mongoose` (^9.13.6)
- `mongodb` (^7.10.1)
- `zod` (^4.6.7)
- `better-auth` (^1.7.31)
- `@better-auth/core` (^1.7.31)
- `@google/genai` (^3.12.0)
- `sslcommerz-lts` (^1.2.0)
- `typescript`
- Dev: `@types/cors` (^2.8.19), `@types/express` (^5.0.6), `@types/node` (^26.6.12), `tsx` (^4.23.16), `typescript` (^7.1.2)

### Project Structure

```
krishihaat-frontend/       # Next.js App Router frontend
  src/app/                  # Route handlers (pages, dashboards, auth)
  src/components/           # UI components (assistant, batches, dashboard, etc.)
  src/lib/                  # Utilities (api.ts, auth.ts, batches.ts)
  src/lib/api.ts            # apiFetch with Bearer JWT support
  .env.example              # Frontend env placeholders
  package.json

krishihaat-backend/        # Express + TypeScript backend
  src/                      # Source (server.ts, modules/, middleware, errors, db)
  src/modules/              # Feature modules (ai, batch, crop, operator, order, payment)
  src/modules/ai/           # AI module (route, controller, service, validation, interface, model)
  src/routes/auth.ts        # BetterAuth auth routes
  .env.example              # Backend env placeholders (includes GEMINI_API_KEY, GEMINI_AI_MODEL)
  package.json
```

### Setup & Run Locally

#### Prerequisites

- Node.js (compatible with project engines) and npm/yarn
- MongoDB instance (same database Better Auth uses; name `krishihaat` by default)
- Google OAuth credentials if using Google sign-in (console.cloud.google.com)
- SSLCommerz sandbox store ID / password / callback URLs for payment flow
- Gemini API key and model name for AI assistant (backend only; set in backend `.env`)
- `.env` files must never be committed (already `.gitignore`d)

#### Frontend

```bash
cd krishihaat-frontend
npm install                     # or `pnpm install` / `yarn install`
cp .env.example .env            # fill in real values; never commit .env
npm run dev                     # starts Next.js at http://localhost:3000
npm run lint                    # lint check
npm run build                   # production build (Next.js Turbopack)
npm run start                   # serve production build
```

#### Backend

```bash
cd krishihaat-backend
npm install                     # or `pnpm install` / `yarn install`
cp .env.example .env            # fill in real values; never commit .env
npm run dev                     # starts Express at http://localhost:5000 (default)
npm run typecheck               # tsc --noEmit
npm run build                 # tsc -p tsconfig.build.json
npm run start                 # node dist/server.js
npm run seed:crops              # seed active crops from script
npm test                        # runs configured test suite (includes stubbed AI tests)
```

#### Environment Variables Reference

Frontend `.env.example` (names + purpose only — do not commit real values):

- `MONGO_URL` — MongoDB connection string (Better Auth users/sessions/database)
- `BETTER_AUTH_SECRET` — generate with `npx @better-auth/cli secret`
- `BETTER_AUTH_URL` — must match frontend URL; used for OAuth callbacks
- `BETTER_AUTH_TRUSTED_ORIGINS` — comma-separated extra origins for auth API
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — Google OAuth
- `NEXT_PUBLIC_API_BASE_URL` — backend base URL used by `src/lib/api.ts`

Backend `.env.example` (names + purpose only — do not commit real values):

- `NODE_ENV` — `development`
- `HOST` — `0.0.0.0`
- `PORT` — `5000`
- `MONGO_URL` — MongoDB connection string (must match frontend's DB)
- `MONGO_DB_NAME` — optional override (test suites use `krishihaat_test`; production leave unset)
- `CORS_ORIGIN` — allowed frontend origin (e.g. `http://localhost:3000`)
- `BETTER_AUTH_URL` — must match frontend `BETTER_AUTH_URL`
- `SSL_COMMERZ_STORE_ID` / `SSL_COMMERZ_STORE_PASSWORD` / `SSL_COMMERZ_STORE_IS_LIVE` — SSLCommerz sandbox
- `SSL_COMMERZ_CALLBACK_BASE_URL` — backend base URL for SSLCommerz callback URLs
- `FRONTEND_BASE_URL` — public base URL for post-callback browser redirects
- `GEMINI_API_KEY` — **backend only**; used exclusively in `src/modules/ai/ai.service.ts`
- `GEMINI_AI_MODEL` — **backend only**; model name for Gemini SDK

> **Gemini AI Assistant Setup:** The Gemini API key and model are configured **only on the backend**. Add `GEMINI_API_KEY=` and `GEMINI_AI_MODEL=` to the backend `.env` file. These values are never exposed to the frontend. The frontend only calls `POST /api/ai/chat` via `apiFetch`. If either variable is missing or empty, the backend returns a controlled 503 `AI_NOT_CONFIGURED` error (no fallback model). Browser console or network panels must never contain `GEMINI_API_KEY`, `GEMINI_AI_MODEL`, or `@google/genai` references.

### Gemini AI Assistant (Backend-only)

- **Endpoint:** `POST /api/ai/chat` (mounted at `/api/ai` in the Express server)
- **Authentication:** `verifyToken` only — any signed-in user (any role) may call it. No `verifyUser`/`verifyOperator`/`verifyAdmin` checks; identity comes solely from the verified JWT.
- **Request contract (validated by Step 1 zod):** `{ messages: [{ role: "user" | "assistant", content: string }, …] }` — 1–10 messages, last message must be from the user, trimmed non-empty content <=2000 chars each, total <=10000 chars; strict zod rejects any unexpected properties (no system instruction, no DB context, no identity).
- **Response:** `{ reply: "assistant text" }` from Gemini on success.
- **System instruction:** Fixed, server-side only. Tells the model its KrishiHaat responsibilities and how to handle catalog context.
- **Live catalog context:** Active crops (max 100, name/category/season/description truncated to 200 chars) + open batches (max 20, public listing fields only: title, cropName, category, district, harvestDate, pricePerKg, minOrderKg, availableKg, deliveryCharge, status). Server-fetched per request, read-only, no DB writes. DB context failure degrades gracefully (marker "unavailable", model must not invent).
- **Error mapping:** Numeric HTTP status is authoritative (429→AI_RATE_LIMITED; 401/403→AI_AUTH_FAILED; other statuses→AI_SERVICE_ERROR). Message heuristics only when no reliable status. Raw Google error bodies never forwarded.
- **Missing config:** If `GEMINI_API_KEY` or `GEMINI_AI_MODEL` is not set, the backend throws a controlled `HttpError 503 AI_NOT_CONFIGURED` with message "The AI assistant is not available right now. Please try again later."
- **No fallback model:** Missing config returns 503; no substitute model is used.
- **Test seam:** `setGeminiClientFactoryForTests()` added for route tests; automated AI tests use a stubbed Gemini client and do not make real Gemini API calls or touch production data.
- **Safety/capability boundary:** Assistant answers platform/crop/batch/pre-order/delivery/storage questions. **Cannot** place, modify, or cancel orders or access private user/order/payment data.
- **Conversation persistence:** None. History is held client-side and sent statelessly per request. No Mongoose model/collection for AI conversations (KrishiHaat has exactly five application collections: users, crops, batches, orders, payments).

### Testing & Verification

- **Backend:** `npm test` runs the configured test suite via `tsx --test` (5 files: payment IPN signature, IPN status, payment callbacks regression, payment race conditions, AI chat). Tests use an isolated `krishihaat_test` database and a stubbed Gemini client; no real Gemini API calls are made, and no production data is touched. `npm run typecheck` runs `tsc --noEmit`.
- **Frontend:** `npm run lint` runs ESLint (verified exit 0). `npm run build` runs Next.js build with TypeScript compilation (verified exit 0). No automated test script is configured for the frontend.
- **Manual verification:** After running both dev servers, visit `/assistant` logged in as any role, send messages, verify login redirect on unauthenticated send, verify loading/typing states, verify user message retained on failure.

### Deployment Notes

- Deploy frontend and backend to your chosen hosting (Vercel, Railway, Render, etc.).
- Set production environment variables on the host (matching `.env.example` names, no real secrets in repo).
- Update `BETTER_AUTH_URL` / trusted origins / CORS `origin` to the deployed domains.
- Set `SSL_COMMERZ_CALLBACK_BASE_URL` / `FRONTEND_BASE_URL` to deployed URLs for payment callbacks.
- Add your production domain to BetterAuth trusted origins and to the server's CORS allowed origins.
- SSLCommerz success_url, fail_url and cancel_url must point to your deployed server, not localhost.
- Confirm the live site URL and admin/operator/user test credentials on deployment before submission.
- Gemini: set `GEMINI_API_KEY` and `GEMINI_AI_MODEL` in the backend production environment.

### Submission Checklist (Assignment)

- [ ] Live site URL (frontend deployed) — `<ADD_DEPLOYED_FRONTEND_URL>`
- [ ] Admin Email: `<ADD_ADMIN_EMAIL>` — verified on live site
- [ ] Admin Password: `<ADD_ADMIN_PASSWORD>` — verified on live site
- [ ] Verified Operator Email: `<ADD_OPERATOR_EMAIL>` — verified on live site
- [ ] Verified Operator Password: `<ADD_OPERATOR_PASSWORD>` — verified on live site
- [ ] User Email: `<ADD_USER_EMAIL>` — verified on live site
- [ ] User Password: `<ADD_USER_PASSWORD>` — verified on live site
- [ ] GitHub Client repo: `https://github.com/mainulislamrabby/krishihaat-frontend.git` (confirmed)
- [ ] GitHub Server repo: `https://github.com/mainulislamrabby/krishihaat-backend.git` (confirmed)
- [ ] At least 20 meaningful client commits + 12 meaningful server commits (per assignment requirement)
- [ ] README.md with project name, purpose, live URL, admin credentials, key features, npm packages used — present at `krishihaat-frontend/README.md`
- [ ] Secure frontend configuration keys using environment variables (.env.local) — .env files gitignored
- [ ] Secure MongoDB, BetterAuth, JWT, SSLCommerz and Gemini credentials using environment variables (.env) — .env files gitignored
- [ ] Server follows modular pattern with feature-based modules each with route/controller/service/model
- [ ] Design encourages recruiters; color contrast, alignment, spacing OK
- [ ] No project similarity to module/ conceptual examples
- [ ] Deployment OK: server working on production, no CORS/404/504 errors, live link working, no errors on route reload
- [ ] Logged-in user not redirected to login on reloading private routes
- [ ] Production domain added to BetterAuth trusted origins and CORS allowed origins
- [ ] SSLCommerz success/ fail/ cancel URLs point to deployed server
- [ ] Live site seed data: >=8 crops, >=2 verified operators, >=10 batches (some sold out, some dispatched/delivered), a few paid orders
- [ ] Loading page (loading.tsx or skeleton), Error 404 page (not-found.tsx), Toast notifications (sonner), Empty states and confirmations
- [ ] AI feature present and README documents what it does

---

*End of README*