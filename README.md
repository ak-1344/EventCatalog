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
3. Open **Authentication → Providers** and enable **Email**.
4. Disable public sign-ups if this is a private admin tool:
   - Authentication → Providers → Email → turn **Confirm email** on as needed
   - Authentication → Providers → disable additional public providers
   - Or Authentication → Settings: disable “Allow new users to sign up”
5. Do not enable anonymous access to the `events` table.

## 5. Database SQL migration

Run the SQL in either of these identical files:

- `supabase/migrations/001_create_events.sql`
- `docs/supabase-sql-editor.sql`

In the Supabase dashboard: **SQL Editor → New query → paste the file → Run**.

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
- Row Level Security: **authenticated** users may SELECT/INSERT/UPDATE/DELETE; there is **no** public write policy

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
- `SUPABASE_SERVICE_ROLE_KEY` is optional for this app’s normal CRUD path. CRUD uses the signed-in user’s session and RLS. Keep the service role key on the server if you need it for maintenance; never import `lib/supabase/admin.ts` into client components.
- `PDF_GENERATION_SECRET` is optional extra protection. If set to a real secret (not the placeholder), `/api/pdf` also requires header `x-pdf-generation-secret`. Session authentication is always required.
- Missing URL/anon key produces a login-page configuration error instead of a silent demo fallback.

## 7. Create the first administrator

1. In Supabase go to **Authentication → Users → Add user**.
2. Create an email/password user (mark the email confirmed).
3. Sign in at `/login` with that account.
4. Only signed-in (authenticated) users can read or change events.
5. There is no public INSERT/UPDATE/DELETE policy. Hiding buttons is not the access control; RLS and middleware are.

If you need several administrators, add more users the same way. Do not share the service role key with operators.

## 8. Local development

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Unauthenticated visitors are redirected to `/login`.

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
3. Create at least one Auth user.
4. PDF generation needs a Node.js runtime that can launch Chromium.

### Vercel / serverless

Playwright’s full Chromium download is often too large or blocked on default serverless images. This project tries `@sparticuz/chromium` when `VERCEL` is set, then falls back to local Playwright.

For reliable PDFs, prefer:

- a Node.js VPS / Docker image with `pnpm exec playwright install chromium --with-deps`, or
- a dedicated PDF worker, or
- Vercel Fluid/Node with a Chromium-compatible layer

If Chromium is missing, the PDF endpoint returns a clear error. It does **not** open `window.print()`.

## 11. PDF generation

- Endpoint: `POST /api/pdf`
- Auth: signed-in administrator (cookies)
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

## 12. Security

- Middleware requires a Supabase Auth session for all app routes except `/login` and `/auth/callback`.
- Server actions and `/api/pdf` call `auth.getUser()` before mutating or exporting.
- RLS allows only the `authenticated` role to touch `events`.
- Service role key is server-only (`lib/supabase/admin.ts`).
- `.env*` is gitignored except `.env.example`.
- Errors shown in the UI do not include stack traces or secrets.

## Application map

| Route | Purpose |
| --- | --- |
| `/login` | Administrator sign-in |
| `/` | Dashboard counts and village statistics |
| `/events/new` | Create event (six sections) |
| `/events/[id]/edit` | Edit event |
| `/manage-events` | Search, filter, sort, paginate, view, delete |
| `/catalogue` | PDF export |

Event records are never written to browser storage. Language preference may be stored in `localStorage` as `event-catalog-language`.
