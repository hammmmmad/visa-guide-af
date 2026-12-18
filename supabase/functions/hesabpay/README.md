# HesabPay hosted checkout integration

Implemented from the official HesabPay API v1 documentation (`https://docs.hesab.com/`).

## Routes (Supabase Edge Function `hesabpay`)

| Route | Method | Purpose |
| --- | --- | --- |
| `/functions/v1/hesabpay/status` | GET | Non-secret configuration status (never returns the API key) |
| `/functions/v1/hesabpay/create` | POST | Create a hosted checkout session for a submitted application (`application_id`, `reference`, `phone`) |
| `/functions/v1/hesabpay/verify` | POST | Check local payment status (optionally reconcile via official Check Transaction when `HESABPAY_MERCHANT_ACCOUNT` is configured) |
| `/functions/v1/hesabpay/webhook` | POST | Verify `signature` + `timestamp` with HesabPay, then process `payment_success` / `payment_failure` idempotently |
| `/functions/v1/hesabpay/manual-payment` | POST | Direct wallet/bank transfer confirmation: validates reference + phone, uploads optional receipt image to private `payment-proofs` bucket, stores a pending `manual_transfer` record |

## Official provider endpoints used

- `POST https://api.hesab.com/api/v1/payment/create-session` (sandbox: `https://api-sandbox.hesab.com`)
- `POST /api/v1/hesab/webhooks/verify-signature`
- `GET /api/v1/hesab/get/transaction-detail/{transaction_id}`

Authentication header: `Authorization: API-KEY <HESABPAY_API_KEY>` (server-side only).

## Required Edge Function secrets

Set these in Supabase Dashboard → Edge Functions → Secrets (or `supabase secrets set`):

- `HESABPAY_API_KEY` — API key from HesabPay Developer Portal (required)
- `HESABPAY_ENV` — `sandbox` or `production` (defaults to `sandbox`)
- `HESABPAY_MERCHANT_ACCOUNT` — optional receiver wallet number used for conservative lookup reconciliation
- `VGAF_SITE_URL` — public site URL used for success/failure redirects (default `https://visaguide.abrdns.com`)

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided automatically by Supabase Edge Functions.

## HesabPay Developer Portal setup

1. Create an API key in HesabPay Developer Portal.
2. In **Developer profile → Registered domains**, add and verify `visaguide.abrdns.com` with the DNS TXT record shown by the portal (production host).
3. In **Developer profile → Webhooks**, register:
   `https://kupggbtpgpggeqziajkh.supabase.co/functions/v1/hesabpay/webhook`
   with events `payment_success` and `payment_failure`.
4. Set the Edge Function secrets above and deploy `hesabpay` (`verify_jwt = false`, see `supabase/config.toml`).
5. Open Admin → HesabPay Settings, confirm status is **Configured**, then enable online payment.

## Safety guarantees

- Amounts come from the database application total, never from browser input.
- Redirects are never trusted as payment proof.
- Webhook signatures are verified through HesabPay before any update.
- Successful webhook processing is idempotent by `transaction_id`; failure events never downgrade a paid order.
- No payment is ever simulated or marked paid without verification.
