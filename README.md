# Event Catalog Management System

Production-ready Next.js application for recording community events, grouping them by village, and downloading portrait or landscape PDF catalogues.

Supabase PostgreSQL is the only source of truth for event records. The app does not store events in localStorage, mock arrays, or demo fallbacks.

## 1. Prerequisites

- Node.js 20.9 or later (Node 22 recommended)
- pnpm 12 (this repository sets `packageManager` to `pnpm@12.3.4`)
- A Supabase project
- Playwright Chromium for PDF generation (`pnpm exec playwright install chromium`)

## 2. Node.js version

Use Node.js **20.9+**. Next.js 16 is not supported on older Node releases.

## 3. Install dependencies

```bash
pnpm install
pnpm exec playwright install chromium
```

The Chromium install is required for direct PDF downloads.

## 4. Supabase project setup

1. Create a project at [https://supabase.com](https://supabase.com).
2. Open **Project Settings → API** and copy:
   - Project URL
   - `anon` `public` key
   - `service_role` key (server-only; never put this in client code)
3. No Supabase Authentication setup is required. This catalog is public.

## 5. Database SQL migration

For a new database, run the SQL in either of these identical files:

- `supabase/migrations/001_create_events.sql`
- `docs/supabase-sql-editor.sql`

In the Supabase dashboard: **SQL Editor → New query → paste the file → Run**.

For a database where the original authentication-only migration was already run, execute `supabase/migrations/002_make_events_public.sql` afterward.

The migration creates:

- `public.events` with UUID primary keys
- `event_date` (required) and `event_time` (optional)
- a single `village_name` text column (Hindi or English)
- `phone_numbers text[]`
- `created_at` / `updated_at` defaults
- `set_updated_at()` trigger
- `normalize_village_name()`
- search/list RPCs: `list_events`, `get_dashboard_stats`, `get_village_statistics`, `list_distinct_villages`, `event_matches_search`
- indexes on date, village, trigram search, and phone numbers
- Row Level Security: `anon` and `authenticated` users may SELECT/INSERT/UPDATE/DELETE so the public page can work without a session

If `pg_trgm` cannot be enabled on your plan, remove the `gin_trgm_ops` index statements and re-run the rest of the file. Search still works through `ilike`.

## 6. Environment variables

Copy the example file and fill in real values. Never commit `.env.local`.

```bash
cp .env.example .env.local
```

`.env.local` structure:

```bash
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_ONLY_SERVICE_ROLE_KEY
PDF_GENERATION_SECRET=YOUR_RANDOM_SECRET
```

Notes:

- `NEXT_PUBLIC_*` values are exposed to the browser. Use only the anon key there.
- `SUPABASE_SERVICE_ROLE_KEY` is optional for maintenance only and must never be imported into client components.
- `PDF_GENERATION_SECRET` is not used by the public application and may be left as its placeholder.
- Missing URL/anon key produces a clear configuration error instead of a silent demo fallback.

## 7. Public access

No login or sign-up is required. Anyone who can access the deployed site can view, create, edit, delete, and export event data. This is intentional for this public catalog; place the site behind a network boundary if you later need restricted management access.

## 8. Local development

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). All catalog pages are public.

Useful commands:

```bash
pnpm test
pnpm typecheck
pnpm lint
```

## 9. Production build

```bash
pnpm build
pnpm start
```

## 10. Deployment

1. Set the same environment variables on the host (Vercel, a Node VPS, etc.).
2. Run the SQL migration on the production Supabase project.
3. PDF generation needs a Node.js runtime that can launch Chromium.

### Vercel / serverless

Playwright’s full Chromium download is often too large or blocked on default serverless images. This project tries `@sparticuz/chromium` when `VERCEL` is set, then falls back to local Playwright.

For reliable PDFs, prefer:

- a Node.js VPS / Docker image with `pnpm exec playwright install chromium --with-deps`, or
- a dedicated PDF worker, or
- Vercel Fluid/Node with a Chromium-compatible layer

If Chromium is missing, the PDF endpoint returns a clear error. It does **not** open `window.print()`.

## 11. PDF generation

- Endpoint: `POST /api/pdf`
- Auth: not required
- Response: `Content-Type: application/pdf` and `Content-Disposition: attachment; filename="event-catalog.pdf"`
- Modes: all events, filtered (village + date range), village-wise (one or more villages)
- Orientation: A4 portrait or A4 landscape
- Columns (fixed): Sr. No. | Village Name | Person Incharge | Phone Number | Event Info | Additional Details | Date
- Font: Noto Sans Devanagari (`public/fonts/NotoSansDevanagari-Regular.ttf` when present, otherwise Playwright system fonts)
- Rows are deduplicated by event UUID before render
- Serial numbers are sequential across pages

Install Chromium on the machine that runs `next start`:

```bash
pnpm exec playwright install chromium
```

## 12. Public-access security note

- There is no login, sign-up, session middleware, or user gate.
- Server actions and `/api/pdf` work without `auth.getUser()`.
- RLS allows the `anon` and `authenticated` roles to touch `events`.
- Service role key is server-only (`lib/supabase/admin.ts`) and is not used for routine CRUD.
- `.env*` is gitignored except `.env.example`.
- Errors shown in the UI do not include stack traces or secrets.

## Application map

| Route | Purpose |
| --- | --- |
| `/` | Dashboard counts and village statistics |
| `/events/new` | Create event (six sections) |
| `/events/[id]/edit` | Edit event |
| `/manage-events` | Search, filter, sort, paginate, view, delete |
| `/catalogue` | PDF export |

Event records are never written to browser storage. Language preference may be stored in `localStorage` as `event-catalog-language`.
