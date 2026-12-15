# Finalised Decisions of Inconsistencies — Korak Digitals

**Rule:** where this file conflicts with Docs 00–29, **this file wins**, once Collins has confirmed the entry.
Affected docs get a one-line "superseded by D-0xx" note later (no rewrites).

**Status values:** Decided → Implemented → Verified (Verified = tests/build actually run by Collins).

---

## D-001 — Device verification (OTP) is opt-in, off by default

- **Date:** 2026-12-14
- **Decided by:** Collins (intentional; confirmed in chat)
- **Conflict:** Doc 08 §4 and Doc 04 §5 (Locked) require OTP for every unrecognised device. Frontend F10 and backend now treat it as a customer setting (`PATCH /api/v1/profile`), bypassed on login unless enabled.
- **Decision:** Device verification is **OFF by default**. The customer can turn it on in Settings → Security. When on, the existing flow applies unchanged (emailed OTP, single-use, hashed, attempt-limited, optional "remember device").
- **Claude's stated concern (recorded once, per Doc 21 §2):** a wallet product with the second step off by default relies entirely on password strength, throttling and lockout.
- **Mitigations (proposed, NOT yet decided):**
  1. Send an email notice on every login from a new device/IP, even when OTP is off.
  2. Require OTP, or password re-entry, for high-impact actions: changing email, changing password, turning verification off, revoking devices.
  3. Prompt the customer to enable verification (dashboard alert) until they choose.
- **Affected docs:** 04 §3–5, 08 §4, 22 B7, 23 F10, 24 §4.3–4.4.
- **Affected code:** backend `DeviceVerificationService`, login flow, profile update request; frontend `/verify-device`, `/settings/security`.
- **Status:** Implemented (opt-in default OFF verified; supersede notes added to Docs 04, 08, 22, 23; mitigations pending decision)

---

## D-002 — Server-side pricing on `POST /api/v1/bills/pay` (no client-trusted prices)

- **Date:** 2026-12-14
- **Decided by:** Collins (confirmed in `/grill-me` review)
- **Conflict:** Doc 08 §10 and Doc 14 §1 require server-side price calculation where the client never supplies a price for packaged products, whereas Doc 25 §3.5 and frontend `data/api.ts` passed client `amount`/`face_amount` (with a hardcoded `₦320` fallback).
- **Decision:** Packaged bill services (data, electricity, cable) resolve authoritative prices on the server from `service_code` + `package_code` and ignore client `amount`/`face_amount`; airtime validates client integer kobo amount (`min ₦10`, positive integer). On the frontend, the hardcoded `₦320` fallback is removed immediately on `main` (`P2.1a`), and omitting `amount`/`face_amount` on data requests is staged on branch `feat/p2-1b-data-no-client-price` (`P2.1b`) to merge as soon as backend server-side pricing is deployed. Wallet-balance check in UI remains UX-only.
- **Affected docs:** 08 §10, 14 §1, 25 §3.5.
- **Affected code:** frontend `src/lib/api/customer.ts`, `src/lib/api/data.ts`, `src/features/data/api.ts`, `src/features/data/DataPurchaseForm.tsx`; backend `BillController` / pricing service (pending in `korak-api`).
- **Status:** Decided (`P2.1a` implemented on `main`; `P2.1b` staged on local branch awaiting `korak-api` deploy)

---

## D-003 — `Idempotency-Key` mandatory and stable per purchase attempt on money POSTs

- **Date:** 2026-12-14
- **Decided by:** Collins (confirmed in `/grill-me` review)
- **Conflict:** Doc 06 §7 and Doc 14 §1 require `Idempotency-Key` on every money-moving POST, but `customerApi.payBill` only sent the header optionally and `AirtimePurchaseForm` / `DataPurchaseForm` minted a new key on every call instead of reusing one key per purchase attempt across retries.
- **Decision:** `customerApi.payBill`, `airtimeApi.purchaseAirtime`, and `dataApi.purchaseData` always send a non-empty `Idempotency-Key` header. Purchase forms mint one stable `Idempotency-Key` per user purchase intent when opening confirmation, reuse it across transient network retries of the same intent, and rotate it only after a definitive outcome or when purchase inputs change.
- **Affected docs:** 06 §7, 14 §1, 25 §3.5.
- **Affected code:** frontend `src/lib/api/client.ts`, `src/lib/api/customer.ts`, `src/lib/api/airtime.ts`, `src/lib/api/data.ts`, `src/features/airtime/AirtimePurchaseForm.tsx`, `src/features/data/DataPurchaseForm.tsx`; backend `POST /api/v1/bills/pay` middleware/request (pending in `korak-api`).
- **Status:** Implemented (frontend)

---

## D-004 — `apiClient` returns real HTTP status and response `Headers`

- **Date:** 2026-12-14
- **Decided by:** Collins (confirmed in `/grill-me` review)
- **Conflict:** `apiClient.get/post/put/patch/delete` wrapped `baseApiClient` and returned a hardcoded `{ data, status: 200, headers: new Headers() }`, discarding `201`/`204` status codes and response headers (`X-Request-ID`, `Location`, etc.).
- **Decision:** Refactor `src/lib/api/client.ts` around an internal `requestWithMeta<T>` so `apiClient.get/post/put/patch/delete` return the real HTTP `status` and `Headers` while `apiClient<T>(endpoint)` and `api.*` continue returning `Promise<T>` directly without breaking existing callers. Support both integer-seconds and HTTP-date `Retry-After` headers on `429`/`423` errors without emitting `NaN`.
- **Affected docs:** 06 §6, 09 §8.
- **Affected code:** `src/lib/api/client.ts`, `src/lib/api/client.test.ts`.
- **Status:** Implemented

---

## D-005 — No silent mock fallbacks in production (`NEXT_PUBLIC_USE_MOCKS=true` gate)

- **Date:** 2026-12-14
- **Decided by:** Collins (confirmed in `/grill-me` review)
- **Conflict:** Multiple feature APIs and views (`numbers`, `vpn`, `social-media`, `support`, `airtime`, `data`, `notifications`, `overview`, `transactions`, `server-session`, and `FundWalletModal` hardcoded account `1299843895`) silently returned mock fixtures or fabricated records when API requests failed.
- **Decision:** Mock fallbacks are strictly gated behind `isMockModeEnabled()` (`process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_USE_MOCKS === "true"`). In production (and by default when `NEXT_PUBLIC_USE_MOCKS` is not `"true"`), API failures never return mock data and instead surface safe error or empty states via `getSafeErrorMessage`. The hardcoded `1299843895` deposit fallback in `FundWalletModal` is removed completely, `revealSocialCredentials` mock never runs in production, and all fixture emails/credentials use `@example.com` and obvious dummy values (Doc 28).
- **Affected docs:** 06 §5, 08 §7–8, 09 §8, 16 §5, 28.
- **Affected code:** `src/lib/api/mock-mode.ts`, `src/features/{wallet,numbers,vpn,social-media,support,airtime,data,notifications,overview,transactions,orders,auth}/*`, `.env.example`.
- **Status:** Implemented

---

## D-009 — Password minimum length standardized at 12 characters

- **Date:** 2026-12-14
- **Decided by:** Collins (confirmed in `/grill-me` review)
- **Conflict:** Doc 08 §1 specifies a minimum of 12 characters (`ChangePasswordForm` enforced 12), whereas `RegisterForm`, `ResetPasswordForm`, and Doc 24 enforced 8 characters.
- **Decision:** Standardize new-password validation on **12 characters minimum** across `RegisterForm`, `ResetPasswordForm`, and `ChangePasswordForm`. `LoginForm` remains `.min(1)` so existing accounts with legacy 8–11 character passwords can still sign in.
- **Affected docs:** 08 §1, 24.
- **Affected code:** frontend `src/features/auth/{RegisterForm,ResetPasswordForm,ChangePasswordForm}.tsx`; backend password rules (pending verification in `korak-api`).
- **Status:** Implemented (frontend)

---

## D-010 — Resolve `"Doc 26"` naming collision on wallet deposit flow types

- **Date:** 2026-12-14
- **Decided by:** Collins (confirmed in `/grill-me` review)
- **Conflict:** `docs/26-support-tickets-api-handoff.md` is Support Tickets, whereas comments in `src/lib/api/types.ts` and `src/lib/api/customer.ts` labeled the Wallet Deposit Flow & Fee Schedule interfaces/methods as `"Doc 26"`. (Backend `users(id)` vs `customers` migration note remains pending in `korak-api`.)
- **Decision:** Correct the section comments in `src/lib/api/types.ts` and `src/lib/api/customer.ts` so `"Doc 26"` exclusively refers to Support Tickets.
- **Affected docs:** 26.
- **Affected code:** `src/lib/api/types.ts`, `src/lib/api/customer.ts`.
- **Status:** Implemented (frontend; backend `users(id)` vs `customers` check pending in `korak-api`)

---

## D-017 — Single generic message for invalid credentials, unknown user, and locked account (`423`)

- **Date:** 2026-12-14
- **Decided by:** Collins (confirmed in `/grill-me` review)
- **Conflict:** Doc 04 §4 and Doc 08 §2 require wrong password, unknown user, and locked account to be indistinguishable, whereas `errors.ts` mapped `423` / `account_locked` to `"Your account is temporarily locked. Please contact support."`, `invalid_credentials` omitted `"username/"`, and `server-session.ts` redirected `423` to `/login?locked=true`.
- **Decision:** `invalid_credentials`, `account_locked`, and HTTP `423` all display `"The username/email or password you entered is incorrect."` (appending `"Please wait <N> seconds before trying again."` only when `Retry-After` is present), evaluated before raw message pass-through. Server-side `423` redirects to plain `/login` without `?locked=true`.
- **Affected docs:** 04 §4, 08 §2.
- **Affected code:** `src/lib/api/errors.ts`, `src/features/auth/server-session.ts`.
- **Status:** Implemented (frontend)

---

## D-016 — Password-reset link `/auth/reset-password` compatibility with `/reset-password`

- **Date:** 2026-12-14
- **Decided by:** Collins (confirmed in `/grill-me` review)
- **Conflict:** Backend password-reset email builds `${FRONTEND_URL}/auth/reset-password?token=...&email=...`, whereas the canonical frontend App Router page is `/reset-password` (`ROUTES.RESET_PASSWORD`).
- **Decision:** Keep `/reset-password` as the canonical frontend route, maintain and test the Next.js rewrite `/auth/reset-password` → `/reset-password` (which preserves `?token=...&email=...` query parameters and passes unauthenticated route checks), and disallow `/auth/` in `robots.ts` alongside `/reset-password`. Update `korak-api` reset notification URL to `/reset-password` when backend packages execute.
- **Affected docs:** 04 §3, 08 §1, 23 F9.2.
- **Affected code:** `next.config.mjs`, `src/app/robots.ts`, `src/next-config.test.ts`, `src/app/robots.test.ts`; backend reset notification (pending in `korak-api`).
- **Status:** Implemented (frontend)

---

## Backlog of candidate entries (not yet decided)

| ID | Topic | Needs from Collins |
|----|-------|--------------------|
| D-006 | Admin manual credit/debit without B12 roles (Doc 13) | Admin types needed |
| D-007 | Webhook signature schemes: pin to one + timestamp tolerance | Provider's actual scheme |
| D-008 | Design drift: hero glow/float animations, font weights 400–800, radius 8px vs 10px (Docs 05, 23) | Keep or remove |
| D-011 | Deposit fee tiers live while pricing/fees OPEN (Doc 14) | Record as decided |
| D-012 | `/admininistator/services` route typo | Rename |
| D-013 | Deferred services (VPN, social) built and shown on landing page (Doc 01) | Keep or hide |
| D-014 | Blade admin + public Blade routes inside `korak-api` vs Docs 02 §3, 03, 06 (API-only; admin under `/api/v1/admin`) | Keep Blade admin (record) or move to API + separate admin app |
| D-015 | `app/Helpers/settinghelper.php` autoload vs Doc 03/10 (no Helper classes) | Replace with a `Setting` service or accept |
| D-018 | Production API host `backend.korakdigital.com` vs Doc 04/17 `api.<domain>` (and README OPEN #22 domain) | Confirm domains; record as decided |
| D-019 | FinityPay chosen and live, but OPEN items 9–11 still open in README | Mark 9 decided; keep refunds/limits OPEN or decide |
| D-020 | Doc 25 `/wallet/fund` + `checkout_url` flow vs live dedicated-account + `/wallet/deposit/*` flow | Is `/wallet/fund` retired? |
| D-021 | Docs 24/25 show an Axios client; real code uses `fetch` (Axios not installed); TanStack Query mentioned but not installed | Mark docs stale |
| D-022 | Playwright and axe required by Docs 09/16 but absent from `package.json` | Approve adding |
| D-023 | Health endpoint: Doc 17 `/up` vs frontend `/api/v1/health`; local port 8000 (Doc 04) vs 8070 (Docs 24/25) | Confirm |
| D-024 | Admin support tickets: Doc 26 specifies `/api/v1/admin/support/...`; built as Blade views | Follow D-014 |
| D-025 | README index stale (v0.3, docs 24–29 missing); `layout.tsx` meta description advertises VPN/social | Update index; edit copy per D-013 |
