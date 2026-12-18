# Visa Guide AF — Website + News Management System

A complete news publishing system for **Visa Guide AF**:

- **Public website** (`/`) — the existing static site, with a dynamic, multilingual news section that reads published articles from the backend API.
- **Admin panel** (`/admin/`) — a secure content studio for writing, previewing and publishing news in **Dari (فارسی)**, **Pashto (پښتو)** and **English**, plus categories and a media library.
- **Backend API** (`/api/...`) — a zero-dependency Node.js server with SQLite storage.

The public homepage and the admin panel are completely separate: visitors only ever receive published articles, while every admin API requires an authenticated session.

---

## 1. Important: hosting requirements

The existing repository on GitHub Pages is **static files only**. GitHub Pages cannot run the Node.js server or store database/uploads. To make the news system and `/admin/` panel work live you need:

1. **A Node.js host** — VPS, Render, Railway, Fly.io, a container, etc. — running **Node.js 22.5 or newer** (Node 24 LTS recommended).
2. **Persistent disk storage** mounted for two folders that must survive restarts and deployments:
   - `data/` — the SQLite database (`data/visa-guide.db`)
   - `uploads/` — uploaded cover images
   If the host has an ephemeral filesystem, attach a persistent volume/disk (or move these paths to a mounted volume with `DATABASE_PATH`).
3. **HTTPS** — put the server behind a reverse proxy / platform load balancer that terminates TLS (Caddy, Nginx, Cloudflare, Render, etc.).
4. **Environment variables / secrets** set on the host's dashboard or secrets manager — never in `index.html`, frontend code, `localStorage`, or GitHub.

Recommended production settings on the Node host:

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `HOST` | `0.0.0.0` (inside a container/VPS behind a proxy) or `127.0.0.1` (proxy on the same machine) |
| `PORT` | Port provided by the platform/host (e.g. `3000`) |
| `PUBLIC_BASE_URL` | `https://visaguide.abrdns.com` (or your HTTPS domain) |
| `TRUST_PROXY` | `1` when behind a trusted reverse proxy/platform (needed for correct client IPs for rate limiting) |
| `COOKIE_SECURE` | `true` (recommended in production) |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | First-run bootstrap admin. Use a unique long password (10+ chars with letters and numbers). Remove them after the admin exists, or leave `ADMIN_PASSWORD` empty and create admins from the server shell. |
| `DATABASE_PATH` | `data/visa-guide.db` on the persistent disk |
| `EXTERNAL_API_TOKEN` | Optional; keep only in server env if needed later |

> **Note:** If the domain's DNS still points at GitHub Pages, switch it (or a subdomain used for the app) to the Node host. The files in this repository still work as a static site for layout reference, but the dynamic news feed and admin panel require the running server.

---

## 2. Quick start (local)

Requirements: **Node.js 22.5+** (uses the built-in `node:sqlite` module). No `npm install` is needed — there are no external dependencies.

```bash
# 1. Optional: create your local environment file
cp .env.example .env
# Edit .env and set local ADMIN_USERNAME / ADMIN_PASSWORD if desired.

# 2. Start the server (a database is created and seeded on first run)
npm start
```

Open:

- Website: <http://127.0.0.1:3000/>
- Admin panel: <http://127.0.0.1:3000/admin/>

### Creating an admin account

On first start, if `ADMIN_USERNAME` and `ADMIN_PASSWORD` are set, that administrator is created automatically (only when no account with that username exists). You can also create accounts from the server shell at any time:

```bash
node scripts/create-admin.js <username> <password> [admin|editor]
# or
npm run create-admin -- <username> <password> admin
```

Rules: username 3–32 characters (`letters`, `numbers`, `.`, `_`, `-`), password 10–128 characters including at least one letter and one number.

Roles:

- **admin** — full access: news, categories, images, and deletion operations.
- **editor** — can create, edit, preview, publish and unpublish news and upload/replace images; cannot delete news, delete images, or create/edit/delete categories.

---

## 3. First-run seed content

The first time the database is created it is seeded once (tracked internally so restarts do not duplicate data):

- Four categories with Dari, Pashto and English names.
- One published sample article — **“Important Immigration Updates for Afghan Nationals”**, category *Immigration News*, publication date **December 18, 2026**, with full trilingual content and a generated cover image (`/uploads/sample-news-cover.png`, copied from `seed/sample-news-cover.png`).

You can edit or delete the sample article from the admin panel like any other article.

---

## 4. Admin panel guide

Open `/admin/`:

1. **Sign in** with an administrator or editor account.
   - **Interface language:** the admin panel can be viewed in **English**, **دری (Dari)** or **پښتو (Pashto)** using the language selector on the sign-in screen or in the top bar. Dari and Pashto switch the layout to right-to-left. The choice is remembered in a non-sensitive `vgaf_admin_lang` preference cookie scoped to `/admin`; article content, category names and media filenames are never translated.
2. **Dashboard** — totals for published articles, drafts, categories and images; the five most recent published articles; quick actions and the publishing workflow.
3. **News Management** — searchable, filterable (status, category) table of all articles with pagination. Row actions: preview, edit, publish/unpublish (editors + admins), delete (admins only).
4. **Article editor**
   - **Languages:** Dari, Pashto and English tabs. Each has *title*, *short description*, *full content*, optional *source name* and *source URL*.
   - **Settings:** primary language, category, publication date, optional custom slug.
   - **Cover image:** upload from your device (JPG, PNG, WebP or GIF, up to `MAX_UPLOAD_MB`, default 5 MB), preview, replace, remove.
   - **Publishing checklist:** live indicator of what is still missing before publishing.
   - **Save draft** stores partial translations privately; only signed-in staff can see drafts.
   - **Preview** shows the article card exactly as it will look to visitors, in all three languages, without publishing.
   - **Publish** requires a complete title, short description and full content in **all three languages**, a category, a cover image, and a valid publication date. Newly published articles appear on the homepage immediately.
   - **Unpublish** moves a live article back to drafts and hides it from the website at once.
5. **Categories** (admins) — create, edit and delete categories with optional Dari/Pashto/English names and slugs. A category still assigned to any article cannot be deleted until those articles are reassigned.
6. **Media Library** — upload images, see dimensions/size/format, see which articles use each image, copy public URLs, replace an image (updates every article using it), and delete unused images (admins only — images in use cannot be deleted).

---

## 5. Public homepage behaviour

- The news section is loaded dynamically from `GET /api/news`; nothing is hardcoded in `index.html`.
- Only **published** articles are returned, newest first (by publication date).
- Cards show cover image, category, date, title and short description on a **#C30000 red card with white text and icons**, rounded corners and subtle shadows.
- Clicking a card/image expands the full content inline below the cover image with a smooth animation and a close/collapse button. No external redirect.
- Language switching (Dari / Pashto / English) reloads the feed in that language and updates text direction (RTL for Dari/Pashto, LTR for English).
- Category filter pills, loading skeletons, error/retry and empty states, and **Load More** pagination are supported.
- Drafts never appear in any public response.

---

## 6. API overview

Public endpoints (no authentication):

| Method & path | Purpose |
| --- | --- |
| `GET /api/health` | Health check |
| `GET /api/news?lang=fa\|ps\|en&page=1&limit=6&category=<slug>` | Published articles, newest first, with pagination and category list |
| `GET /api/news/:slug` | One published article (Dari preferred) |
| `GET /api/categories?lang=...` | Categories with published article counts |

Admin endpoints (all except `session` and `login` require the session cookie; mutations also require the CSRF token header):

| Method & path | Role | Purpose |
| --- | --- | --- |
| `GET /api/admin/session` | — | Session check or pre-auth CSRF token |
| `POST /api/admin/login` | — | Sign in (rate-limited) |
| `GET /api/admin/me` | any | Current user + CSRF token |
| `POST /api/admin/logout` | any | End session |
| `GET /api/admin/dashboard` | any | Counts + recent published |
| `GET /api/admin/news` | any | Admin list (status/category/search/pagination) |
| `POST /api/admin/news` | editor+ | Create article (draft or published) |
| `GET /api/admin/news/:id` | any | Full article including all translations |
| `PUT /api/admin/news/:id` | editor+ | Update article |
| `DELETE /api/admin/news/:id` | admin | Delete article |
| `POST /api/admin/news/:id/publish` | editor+ | Publish a draft |
| `POST /api/admin/news/:id/unpublish` | editor+ | Move back to drafts |
| `POST /api/admin/news/preview?lang=...` | editor+ | Render preview payload without saving |
| `GET /api/admin/categories` | any | List categories with counts |
| `POST /api/admin/categories` | admin | Create category |
| `PUT /api/admin/categories/:id` | admin | Update category |
| `DELETE /api/admin/categories/:id` | admin | Delete unused category |
| `GET /api/admin/images` | any | List uploaded images + limits + usage |
| `POST /api/admin/images` | editor+ | Upload image (multipart field `image`) |
| `POST /api/admin/images/:filename/replace` | editor+ | Replace image and update its usages |
| `DELETE /api/admin/images/:filename` | admin | Delete unused image |

---

## 7. Database

SQLite database at `data/visa-guide.db` (path configurable via `DATABASE_PATH`). Tables:

- `administrators` — id, username (unique), password_hash (scrypt), role, created_at, updated_at
- `admin_sessions` — id, administrator_id, token_hash, csrf_token, created_at, expires_at, last_seen_at, ip, user_agent
- `categories` — id, slug (unique), name, name_fa, name_ps, name_en, created_at
- `news` — id, slug (unique), category_id (FK → categories), cover_image, status (`draft`/`published`), primary_language, published_at, created_at, updated_at
- `news_translations` — id, news_id (FK → news, cascade delete), language (`fa`/`ps`/`en`), title, short_description, full_content, source_name, source_url; unique `(news_id, language)`
- `app_meta` — internal key/value flags (e.g. one-time seed marker)

Indexes cover article listing/sorting, category lookups, translation lookups and session expiry.

---

## 8. Security overview

- **Passwords:** scrypt hashes with per-user random salt; constant-time comparison; dummy hash for unknown usernames to reduce timing leaks.
- **Sessions:** random 256-bit tokens; only SHA-256 hashes are stored in the database; sent to the browser as `HttpOnly`, `SameSite=Strict` cookie (`Secure` in production / HTTPS).
- **CSRF:** every authenticated mutation requires `X-CSRF-Token` matching the session's CSRF token; login uses a pre-auth CSRF cookie + header pair. Same-origin validation is also enforced on mutations.
- **Login rate limiting:** repeated failed logins (5 failures within 15 minutes per IP + username) are temporarily blocked.
- **Authorization:** role checks on every admin route (editor vs admin).
- **Input validation & sanitization:** server-side validation on all fields and limits; content is rendered as escaped text (no HTML injection); only `http(s)` source URLs are accepted.
- **Uploads:** validated by magic bytes (PNG, JPEG, GIF, WebP — not by filename or client MIME), size-limited, served from generated filenames in `/uploads/` with inline disposition.
- **Headers & CSP:** security headers on responses; the admin panel uses a strict Content-Security-Policy (`script-src 'self'`, `style-src 'self'`, no inline scripts/styles), `X-Frame-Options: DENY`, `nosniff`, and no third-party resources.
- **Secrets:** credentials and configuration live only in server environment variables / `.env` (git-ignored). The frontend never stores tokens in `localStorage`/`sessionStorage`; the admin CSRF token is kept in memory only. `.env.example` contains placeholders only. The only cookie written by admin frontend code is the non-sensitive `vgaf_admin_lang` interface-language preference (`SameSite=Strict`, `Path=/admin`), which carries no credentials or tokens.
- **Static protection:** server config, database, uploads folder listing, and `.env` are not served as static files.

---

## 9. Project structure

```
index.html                  Public homepage (dynamic news feed)
admin/
  index.html                Admin SPA shell
  admin.css                 Admin panel styles
  admin.js                  Admin panel application (routing, API, views)
  i18n.js                   Admin interface translations (English · دری · پښتو) and language switcher
server.js                   Server entrypoint
server/
  app.js                    HTTP routing (API, admin, uploads, static site)
  api.js                    Public + admin API handlers
  auth.js                   Password hashing, sessions, CSRF, RBAC, rate limit
  db.js                     SQLite schema, indexes, seeding
  validation.js             Field validation, sanitization, image detection
  http.js                   HTTP helpers, cookies, multipart, static serving
  config.js                 Environment config loader
  seed-data.js              Initial categories + sample trilingual article
scripts/
  create-admin.js           CLI to create administrator accounts
  generate-sample-cover.js  Generates seed/sample-news-cover.png
seed/
  sample-news-cover.png     Professional sample article cover (1200x750)
data/.gitkeep               SQLite database folder (runtime files ignored)
uploads/.gitkeep            Uploaded images folder (runtime files ignored)
```

---

## 10. Deployment checklist

1. Push this repository to your Git host and connect it to a Node.js-capable host (or copy it to your VPS).
2. Set environment variables (`NODE_ENV`, `HOST`, `PORT`, `PUBLIC_BASE_URL`, `TRUST_PROXY`, `COOKIE_SECURE`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `DATABASE_PATH` as needed).
3. Mount persistent storage for `data/` and `uploads/`.
4. Start with `npm start` and confirm `/api/health` responds.
5. Open `/admin/`, sign in with the bootstrap admin, change/set a strong password by creating your own admin accounts, and remove the bootstrap `ADMIN_PASSWORD` from the host env.
6. Put HTTPS in front of the app, and point your domain's DNS at the Node host.
7. Publish a test article and verify it appears on `/`.
