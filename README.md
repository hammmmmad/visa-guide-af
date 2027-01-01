# Visa Guide AF — Website + News Management System

A multilingual news publishing platform for **Visa Guide AF**:

- **Public website** (`/`) — the existing static site with a dynamic, trilingual news section loaded from Supabase.
- **Admin panel** (`/admin/`) — a content studio for writing, previewing and publishing news in **Dari (دری)**, **Pashto (پښتو)** and **English**, plus categories and a media library.
- **Backend** — **Supabase**: Postgres database + RPC functions, Supabase Auth for staff sign-in, Supabase Storage for cover images, Row Level Security (RLS) policies and a strict request/response boundary.

The frontend is pure static HTML/CSS/JS and can be hosted on **GitHub Pages** or any static host. No Node.js server is required in production.

---

## 1. Architecture

```
Browser (static site + /admin/)
        │  publishable key (public) + Supabase Auth JWT
        ▼
Supabase project
  ├─ Auth            staff login (username → <username>@vgaf.local)
  ├─ Postgres        categories, news, news_translations, media
  ├─ RPC functions   public_news, public_news_detail, public_categories,
  │                  admin_dashboard, admin_save_news, admin_save_category, …
  ├─ RLS policies    anon sees only published articles; only staff RPCs write
  └─ Storage         public bucket `news-covers` for cover images
```

The Supabase URL and **publishable** key are public configuration stored in meta tags:

- `index.html` → `vgaf-supabase-url`, `vgaf-supabase-key`
- `admin/index.html` → `vgaf-supabase-url`, `vgaf-supabase-key`

The **secret** key (`sb_secret_...`) and Management API token (`sbp_...`) are **never** included in frontend files or Git. They are only needed for project setup/migration and live in the local `.env` (git-ignored).

> The existing `server.js` / `server/` files are a legacy local Node.js + SQLite preview server. The current website and admin panel do **not** call `/api/*`; all data comes from Supabase.

---

## 2. Supabase project setup

Current project configuration:

- **Project ref:** `kupggbtpgpggeqziajkh`
- **Project URL:** `https://kupggbtpgpggeqziajkh.supabase.co`
- **Region:** `ap-southeast-2`

### Database schema, RPC functions, RLS and Storage

The full backend definition is in:

```text
supabase/migrations/20261218000000_init.sql
```

It creates:

- Tables `public.categories`, `public.news`, `public.news_translations`, `public.media`
- Validation and serialization helpers
- Public RPC functions: `public_news`, `public_news_detail`, `public_categories`
- Protected admin RPC functions: `admin_me`, `admin_dashboard`, `admin_list_news`, `admin_get_news`, `admin_save_news`, `admin_set_news_status`, `admin_delete_news`, `admin_preview_news`, `admin_list_categories`, `admin_save_category`, `admin_delete_category`, `admin_list_images`, `admin_register_image`, `admin_delete_image`, `admin_complete_image_replace`
- Row Level Security policies (anonymous users can only read published news/translations and public categories; all writes go through role-checked security-definer RPCs)
- Public Storage bucket `news-covers` (5 MB limit, PNG/JPEG/WebP/GIF) with upload/replace/delete policies for authenticated staff

Apply the migration in the Supabase **SQL Editor**, or through the Management API:

```bash
curl -X POST "https://api.supabase.com/v1/projects/<project-ref>/database/query" \
  -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  --data "$(node -e 'console.log(JSON.stringify({query: require("fs").readFileSync("supabase/migrations/20261218000000_init.sql","utf8")}))')"
```

### Staff accounts (Supabase Auth)

Staff sign in with a username and password. The admin panel converts a username without `@` to `<username>@vgaf.local` before calling Supabase Auth. The account's `app_metadata` must contain its role and username:

```json
{ "role": "admin", "username": "admin" }
```

- `role: "admin"` — full access (news, categories, images, deletions)
- `role: "editor"` — create/edit/preview/publish/unpublish news and upload/replace images; cannot delete news/images or manage categories

Current initial account:

- Username: `admin` (email `admin@vgaf.local`)
- Password: `visaguide` (all lowercase letters, no numbers; change it from Supabase Auth when possible)

To create another staff account, use the Auth Admin API with the secret key (server-side only):

```bash
curl -X POST "https://<project-ref>.supabase.co/auth/v1/admin/users" \
  -H "apikey: $SUPABASE_SERVICE_ROLE_KEY" \
  -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "editor1@vgaf.local",
    "password": "UseAStrongPassword123",
    "email_confirm": true,
    "app_metadata": { "role": "editor", "username": "editor1" }
  }'
```

---

## 3. Seed content and categories

The project is seeded with the four navigation categories (in display order):

| # | Slug | English | دری | پښتو |
| --- | --- | --- | --- | --- |
| 1 | `visa` | Visa | ویزا | ویزا |
| 2 | `humanitarian` | Humanitarian | بشردوستانه | بشردوستانه |
| 3 | `work` | Work (Job) | کار (شغل) | کار (دنده) |
| 4 | `scholarship` | Scholarship | بورسیه تحصیلی | تحصیلي بورس |

- One published sample article — **“Important Immigration Updates for Afghan Nationals”**, category **Visa**, publication date **December 18, 2026**, with full trilingual content and cover image stored in Supabase Storage (`news-covers/sample-news-cover.png`).
- In both the public category bar and the admin panel, all four categories are shown even when they have 0 published articles, so new topics can be prepared in advance.
- The public category filter order follows category creation order (`Visa`, `Humanitarian`, `Work (Job)`, `Scholarship`).

---

## 3.1 Complete Services Web App (Static Pages + Supabase)

New public pages powered directly by Supabase RPCs and the shared `app.css` / `app.js` shell:

| Page | Purpose |
| --- | --- |
| `categories.html` | Four main service sections: Humanitarian Visa, Scholarships, Job Opportunities, Software Development |
| `humanitarian-visa.html` + `visa-program.html?id=` | Country/program cards with flag, short description, fee badge, cart + WhatsApp icons, and full program detail page |
| `scholarships.html` + `scholarship.html?id=` | Education-level tabs (Grade 12, Bachelor, Master, PhD, Other), scholarship cards, and full scholarship detail page with deadline, requirements, documents, funding, fee and payment options |
| `jobs.html` + `job.html?id=` | Job announcement cards with organization, location, type, deadline, expired marking, cart icon only when a paid registration fee is configured, WhatsApp icon, and full details page |
| `software-development.html` + `software-service.html?id=` | Software service category tabs, service cards, price/delivery time, and full service detail page with Request a Service + WhatsApp |
| `cart.html` | Unified shopping cart, registration form, application submission, HesabPay placeholder section, application reference and tracking by reference + phone |

Key behaviour:

- Fixed bottom navigation on all public pages (order: **More · Categories · Home · Representative · Payments**), Home elevated in the centre; old footers were removed from every HTML page.
- Top controls: red language selector (Dari / Pashto / English, RTL/LTR, saved in `vgaf-lang`) and dark mode toggle (saved in `srs-theme`).
- Red service cards (`#C30000`) with white icons/text; each applicable card has white shopping-cart and WhatsApp action icons. WhatsApp uses `https://wa.me/93792665622` (`0792665622`) with a prefilled service message.
- Dynamic data comes from `public_items(p_kind)` and `public_settings()`; nothing is hardcoded in HTML.
- Registration fee presets (stored in Website Settings and editable per program in the dashboard):
  - Humanitarian Visa: Individual **2,000 AFN**, Family **2,500 AFN**
  - Scholarship registration per country: **3,000 AFN**
  - Job opportunity registration: **1,500 AFN**
  - Software services: price per service
- Public applications are submitted through `public_submit_application`, which recalculates all prices from the database (never trusts client prices) and stores `status = pending`, `payment_status = pending`. Submission returns a reference number (e.g. `VGAF-261218-ABC123`).
- Application tracking: `public_track_application(reference, phone)` verifies both values and returns status, payment status, total and items.

### Extended Admin Dashboard sections

Sidebar sections in `/admin/`:

1. Dashboard Overview — news, visa, scholarship, job, software, application and payment statistics
2. News Management (existing)
3. Humanitarian Visa Management — per-program country, trilingual fields, flag/cover uploads, individual/family fee selection, publish/unpublish/archive/delete
4. Scholarship Management — levels, deadlines, trilingual fields, images, fee (3,000 AFN preset)
5. Job Management — organization, location, type, deadline, salary, application link, optional fee (1,500 AFN preset, 0 = no paid service), images/logo, archive
6. Software Development Management — 8 categories, prices, delivery time, trilingual details
7. News Categories Management (existing)
8. Media Library (existing news media)
9. Applications & Orders (admin) — search, filters, view items, update application/payment status, admin note, delete
10. Payment Management (admin) — payment stats, order payment statuses, transactions/audit records
11. HesabPay Settings (admin) — non-secret display settings, integration status, required server env placeholders; online enabling is blocked until official API integration is configured
12. Website Settings (admin) — site name, WhatsApp number/link, contact email/phone, default language/currency, default registration fee presets
13. Administrator Management (admin) — create/edit/delete admin and editor accounts (Supabase Auth via security-definer RPC), protected against deleting yourself or the last administrator

Database additions in `supabase/migrations/20261218020000_services_app.sql`:

- `service_items` (kind: `visa`/`scholarship`/`job`/`software`, status: `draft`/`published`/`archived`, `data jsonb`)
- `applications`, `application_items`, `payment_transactions`
- `site_settings` (`website`, `hesabpay`)
- Public RPCs: `public_items`, `public_settings`, `public_submit_application`, `public_track_application`
- Admin RPCs for items, applications, payments, settings, staff; extended `admin_dashboard`
- Storage bucket `site-media` (public read, editor insert/update/delete) for flags, covers, logos and service images
- RLS: public can only read published `service_items`; applications/payments/settings/staff are not publicly readable; writes go through role-checked RPCs

### HesabPay hosted checkout integration (official API v1)

Implemented from the official HesabPay documentation (`https://docs.hesab.com/`) and deployed as the Supabase Edge Function `hesabpay` (`verify_jwt = false`):

- `POST /functions/v1/hesabpay/create` — creates a hosted checkout session for a submitted application. Amounts and items are read from the database, never from browser input. `user_id` = application reference.
- `POST /functions/v1/hesabpay/webhook` — verifies `signature` + `timestamp` with `POST /api/v1/hesab/webhooks/verify-signature` before processing. `payment_success` updates `payment_transactions` and `applications.payment_status = 'paid'` idempotently by `transaction_id`; `payment_failure` never downgrades a paid order.
- `POST /functions/v1/hesabpay/verify` — checks the local payment state (optionally reconciles through official `GET /api/v1/hesab/get/transaction-detail/{transaction_id}` when `HESABPAY_MERCHANT_ACCOUNT` is configured and every field matches).
- `GET /functions/v1/hesabpay/status` — non-secret configuration status used by Admin → HesabPay Settings.

Required Edge Function secrets:

- `HESABPAY_API_KEY` — API key from HesabPay Developer Portal (required)
- `HESABPAY_ENV` — `sandbox` or `production` (defaults to `sandbox`)
- `HESABPAY_MERCHANT_ACCOUNT` — optional receiver wallet number for Check Transaction reconciliation
- `VGAF_SITE_URL` — public site URL for redirects (default `https://visaguide.abrdns.com`)

HesabPay Developer Portal setup:

1. Create an API key for the merchant account where payments should be received.
2. Verify `visaguide.abrdns.com` in **Developer profile → Registered domains** using the DNS TXT record shown by HesabPay.
3. Register webhook URL `https://kupggbtpgpggeqziajkh.supabase.co/functions/v1/hesabpay/webhook` for `payment_success` and `payment_failure`.
4. Set the Edge Function secrets, confirm Admin → HesabPay Settings shows **Configured**, enable online payment and make a real test payment.

Until `HESABPAY_API_KEY` is configured, `/create` returns `503` and no payment is simulated or marked paid. Browser redirects return to `payment-result.html` and are never treated as payment proof.

### Direct transfer payment mode (active, no merchant account required)

Because a HesabPay business/merchant account is not available, the site payment section uses **direct transfer + receipt verification** (`payment_mode = manual_transfer`):

- **AfPay / HesabPay bank-transfer account:** `9004134538514047`
- **HesabPay wallet number:** `0783873265`
- **ATOMA / Momo account:** `0778501861` (shown with the ATOMA logo)
- **HesabPay QR image:** `/images/hesabpay-qr.jpg`

Customers transfer the exact registration fee, then submit the payment method, payer name, sender account, transaction/receipt number, optional note and optional receipt image. `POST /functions/v1/hesabpay/manual-payment` validates the application reference + phone, uploads the receipt to the private `payment-proofs` bucket and stores a pending `manual_transfer` record via `hesabpay_submit_manual_payment`. An administrator reviews the receipt in Admin → Payment Management (signed URL preview) and marks the application Payment Status = Paid, which also marks the pending transfer record paid. No online charge is simulated; API hosted checkout remains optional when a business API key is later configured.

### AI PDF import with DeepSeek

The admin panel can import a PDF announcement (Humanitarian Visa, Scholarship, Job Opportunity, Software Development or News Article), extract readable text in the browser (OCR for scanned pages when available), and send the text to the Supabase Edge Function `pdf-extract`. The function always calls the **DeepSeek API** with the **`deepseek-flash` model (DeepSeek V4.1 Flash 1214)** and the Visa Guide extraction/translation system prompt, returning the structured CMS JSON with English and Dari fields already filled and translated (news articles additionally receive Dari, Pashto and English title/summary/content). If the AI service is unavailable (for example, an out-of-balance DeepSeek account), every PDF import automatically falls back to the built-in offline parser so extraction still works. The admin reviews the editable form and saves it like any other item. News banner/cover images are optional and are uploaded manually in the editor.

- **Function:** `supabase/functions/pdf-extract/index.ts` (+ `prompt.ts` system prompt)
- **Function call:** `POST /functions/v1/pdf-extract` with the signed-in staff Supabase JWT, body `{ "text": "...", "kind": "visa|scholarship|job|software|news", "filename": "..." }`
- **Auth:** only staff accounts (`admin` or `editor` role) may call it; the browser never sees the DeepSeek key.
- **Auto category detection:** the detected category opens the matching admin form automatically (with a notice if it differs from the current section).
- **Field mapping:** `admin/pdf-import.js` (`mapAiToItem`) maps the schema to every relevant CMS field for all four item kinds; basic offline parsing remains available by unchecking “Use AI”.
- **Admin UI:** each of the four management pages now has an **Import PDF (AI)** button.

Required Edge Function secrets (`supabase secrets set ...` or Dashboard → Edge Functions → Secrets):

- `DEEPSEEK_API_KEY` — DeepSeek API key (required; server-side only)
- `DEEPSEEK_API_URL` — optional, defaults to `https://api.deepseek.com/chat/completions`

Deploy the function with `verify_jwt = true` (see `supabase/config.toml`):

```bash
supabase functions deploy pdf-extract --project-ref kupggbtpgpggeqziajkh
```

Never place `DEEPSEEK_API_KEY` in HTML, `admin/*`, localStorage, public APIs or Git.

## 4. Admin panel guide

Open `/admin/`:

1. **Sign in** with an administrator or editor account.
   - **Interface language:** the panel can be viewed in **English**, **دری (Dari)** or **پښتو (Pashto)** using the selector on the sign-in screen or in the top bar. Dari/Pashto switch the layout to right-to-left. The choice is remembered in a non-sensitive `vgaf_admin_lang` preference cookie scoped to `/admin`; article content, category names and media filenames are never translated.
2. **Dashboard** — totals for published articles, drafts, categories and images; the five most recent published articles; quick actions and the publishing workflow.
3. **News Management** — searchable, filterable (status, category) table of all articles with pagination. Row actions: preview, edit, publish/unpublish (editors + admins), delete (admins only).
4. **Article editor**
   - **Languages:** Dari, Pashto and English tabs. Each has *title*, *short description*, *full content*, optional *source name* and *source URL*.
   - **Settings:** primary language, category, publication date, optional custom slug.
   - **Cover image:** upload from your device (JPG, PNG, WebP or GIF, up to 5 MB), preview, replace, remove. Uploads go directly to Supabase Storage; image bytes are checked by magic numbers before upload.
   - **Publishing checklist:** live indicator of what is still missing before publishing.
   - **Save draft** stores partial translations privately; only signed-in staff can see drafts.
   - **Preview** shows the article card exactly as it will look to visitors, in all three languages, without publishing.
   - **Publish** requires a complete title, short description and full content in **all three languages**, a category, a cover image, and a valid publication date. Newly published articles appear on the homepage immediately.
   - **Unpublish** moves a live article back to drafts and hides it from the website at once.
5. **Categories** (admins) — create, edit and delete categories with Dari/Pashto/English names and slugs. A category still assigned to any article cannot be deleted until those articles are reassigned.
6. **Media Library** — upload images, see dimensions/size/format, see which articles use each image, copy public URLs, replace an image (updates every article using it), and delete unused images (admins only — images in use cannot be deleted).

---

## 5. Public homepage behaviour

- The news section is loaded dynamically from the Supabase RPC `public_news`; nothing is hardcoded in `index.html`.
- Only **published** articles are returned, newest first (by publication date). Drafts are never returned by the public function or RLS.
- Cards show cover image (from Supabase Storage), category, date, title and short description on the existing red news cards.
- Clicking a card/image expands the full content inline; no external redirect.
- Language switching (Dari / Pashto / English) reloads the feed in that language and updates text direction (RTL for Dari/Pashto, LTR for English).
- Category filter pills always show all four navigation categories (`Visa`, `Humanitarian`, `Work (Job)`, `Scholarship`) plus **All**, even when a category currently has no articles.
- Loading skeletons, error/retry, empty states and **Load More** pagination are supported.

---

## 6. Backend API (Supabase RPC)

Public RPC functions (callable with the publishable key):

| RPC | Purpose |
| --- | --- |
| `public_news(p_lang, p_category, p_page, p_limit)` | Published articles, newest first, with pagination and all categories |
| `public_news_detail(p_slug, p_lang)` | One published article |
| `public_categories(p_lang)` | Categories with published article counts |

Protected RPC functions (require a staff Supabase Auth JWT; role checks inside each function):

| RPC | Role | Purpose |
| --- | --- | --- |
| `admin_me()` | editor+ | Current staff profile |
| `admin_dashboard()` | editor+ | Counts + recent published |
| `admin_list_news(p_status, p_category, p_search, p_page, p_limit)` | editor+ | Admin list |
| `admin_get_news(p_id)` | editor+ | Full article with all translations |
| `admin_save_news(p_id, p_payload)` | editor+ | Create/update article with full validation |
| `admin_set_news_status(p_id, p_status, p_payload)` | editor+ | Publish / unpublish |
| `admin_delete_news(p_id)` | admin | Delete article |
| `admin_preview_news(p_payload, p_lang)` | editor+ | Preview payload without saving |
| `admin_list_categories()` | editor+ | List categories with counts |
| `admin_save_category(p_id, p_payload)` | admin | Create/update category |
| `admin_delete_category(p_id)` | admin | Delete unused category |
| `admin_list_images()` | editor+ | Media list + limits + usage |
| `admin_register_image(...)` | editor+ | Record uploaded image metadata |
| `admin_complete_image_replace(...)` | editor+ | Replace image and update article references |
| `admin_delete_image(p_filename)` | admin | Delete unused image |

Storage: uploads use `POST /storage/v1/object/news-covers/<filename>` with the authenticated staff JWT; public image URLs are served from `/storage/v1/object/public/news-covers/<filename>`.

---

## 7. Database (Supabase Postgres)

Tables in schema `public`:

- `categories` — id, slug (unique), name, name_fa, name_ps, name_en, created_at, updated_at
- `news` — id, slug (unique), category_id (FK → categories), cover_image, status (`draft`/`published`), primary_language (`fa`/`ps`/`en`), published_at, created_at, updated_at
- `news_translations` — id, news_id (FK → news, cascade delete), language, title, short_description, full_content, source_name, source_url; unique `(news_id, language)`
- `media` — id, filename (unique), path, url (unique), mime, size_bytes, width, height, created_at, created_by

Auth users live in Supabase `auth.users`; staff role and username are stored in `app_metadata`.

---

## 8. Security overview

- **Passwords & sessions:** managed by Supabase Auth (JWT access tokens + refresh tokens). The admin panel keeps the session in `sessionStorage` for the current tab only; the access token is also held in memory. No credentials or tokens are placed in `localStorage`.
- **Authorization:** two layers — RPC functions validate the JWT `app_metadata.role` (`admin` vs `editor`) on every call, and Postgres RLS policies deny direct table writes from API roles. Anonymous visitors can only read published rows via policies/public RPCs; the `media` table is not readable by anonymous users.
- **CSRF:** authentication uses `Authorization: Bearer` headers, not cookies, so cross-site cookie CSRF does not apply. The only cookie written by frontend code is the non-sensitive `vgaf_admin_lang` language preference (`SameSite=Strict`, `Path=/admin`).
- **Validation:** all article/category validation (required translations, lengths, hex/hyphen slugs, URL schemes, publication date, category/media existence, slug conflicts) runs in Postgres RPC functions; errors are returned as structured field errors.
- **Uploads:** images are checked by magic bytes in the browser before upload; the Storage bucket enforces a 5 MB limit and PNG/JPEG/WebP/GIF MIME allow-list; Storage policies require an authenticated editor/admin session.
- **Extended tables (20261218020000):** RLS hides drafts/archived items from public; applications, payment transactions, settings and staff data are only accessible through role-checked RPCs (`admin` for applications/payments/settings/staff; editors can manage service content except deletion). Public application submission recalculates fees from database rows and cannot set payment status to paid.
- **Secrets:** the Supabase secret key and Management API token are only stored in the local git-ignored `.env` for setup/migrations. Frontend files contain only the public publishable key. Never commit `.env` or put `sb_secret_...` / `sbp_...` in `index.html`, `admin/*`, `localStorage` or Git.
- **Content rendering:** article/category text is rendered with HTML escaping in both the homepage and admin panel; source URLs are restricted to `http(s)`.

---

## 9. Project structure

```text
index.html                  Public homepage (news feed via Supabase RPC)
app.css / app.js            Shared public Web App shell (language, dark mode, bottom nav, cart, RPC, icons)
categories.html             Main service categories page
humanitarian-visa.html      Humanitarian Visa programs list
visa-program.html           Humanitarian Visa program details
scholarships.html           Scholarships list with education-level tabs
scholarship.html            Scholarship details
jobs.html                   Job Opportunities list
job.html                    Job details
software-development.html   Software Development services list
software-service.html       Software service details
cart.html                   Unified cart, application submission and tracking
admin/
  index.html                Admin SPA shell + public Supabase config meta tags
  admin.css                 Admin panel styles
  admin.js                  Admin panel application (routing, views, UI, extended management sections)
  backend.js                Supabase Auth/RPC/Storage adapter (no secret key)
  i18n.js                   Admin translations (English · دری · پښتو) + switcher
supabase/
  migrations/
    20261218000000_init.sql Tables, helpers, RPCs, RLS, Storage bucket/policies (news)
    20261218020000_services_app.sql Services, applications, payments, settings, staff RPCs/RLS
  functions/hesabpay/       HesabPay secure Edge Function scaffold (no provider endpoints invented)
seed/
  sample-news-cover.png     Sample article cover (1200x750)
server.js / server/         Legacy optional local Node.js + SQLite preview server
scripts/, data/, uploads/   Legacy server helpers/runtime folders
```

---

## 10. Deployment checklist

1. Ensure the Supabase project is active and the migration in `supabase/migrations/20261218000000_init.sql` has been applied.
2. Confirm `index.html` and `admin/index.html` contain the correct public `vgaf-supabase-url` and `vgaf-supabase-key` meta tags.
3. Deploy the repository to GitHub Pages or any static host (HTTPS recommended).
4. Verify `/admin/` sign-in, create a draft, upload a cover image, preview, publish, and check the homepage in Dari/Pashto/English.
5. Keep the secret key out of the repository; rotate the Management API token (`sbp_...`) after migration work is complete.
6. For local preview you can still run `node server.js` (or any static file server), but all data requests go directly to Supabase.
