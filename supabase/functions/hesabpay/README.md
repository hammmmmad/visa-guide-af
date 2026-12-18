# HesabPay integration scaffold

Official HesabPay API/APL credentials and API documentation have **not** been provided yet, so real payment creation, verification and callback processing are intentionally **not** implemented and no payment is simulated.

## Current behavior

- `supabase/functions/hesabpay/index.ts` returns `503` if required secrets are missing and `501` for `/create`, `/verify`, `/callback` until the provider implementation is added from official documentation.
- The public cart saves applications with:
  - `status = pending`
  - `payment_status = pending`
- The Admin Dashboard **HesabPay Settings** section only stores non-secret display settings (`provider_label`, `currency`, `notes`). Enabling online payment from the dashboard is intentionally blocked until the backend integration is verified.
- Admin **Payment Management** shows order payment statuses and `payment_transactions` (provider records and manual audit entries). Manual status changes create an audit record and are not automatic payment confirmations.

## Required server-side secrets (placeholders)

Set these as Supabase Edge Function secrets (never in HTML, frontend JS, browser storage, public APIs or Git):

- `HESABPAY_API_BASE_URL`
- `HESABPAY_MERCHANT_ID`
- `HESABPAY_API_KEY`
- `HESABPAY_WEBHOOK_SECRET`

## What is needed to activate real payments

1. Official HesabPay API/APL documentation (endpoint paths, request/response schema, signature/verification algorithm, callback format).
2. Live or sandbox credentials stored as Supabase Edge Function secrets.
3. Implement `/create`, `/verify`, `/callback` in `index.ts` strictly according to the provider documentation:
   - create payment for an `applications` row and return provider checkout info;
   - verify payment with the provider before updating;
   - validate callback signature, update `payment_transactions`, and set `applications.payment_status = paid` only on verified confirmation;
   - keep `applications.status` workflow (`pending`, `under_review`, `approved`, `rejected`, `completed`) managed in the admin dashboard.
4. Configure the provider callback URL to point to the deployed callback route and test in sandbox before enabling online payment in Admin → HesabPay Settings.
