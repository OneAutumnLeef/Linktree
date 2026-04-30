# Editorial Linktree

Photo-first, deeply restrained personal links page. Single-screen mobile (390×844),
hidden admin studio at `/studio`, Google sign-in via Supabase Auth, click tracking
in Postgres + GA4. Deploys to GitHub Pages at `linktree.derajyojith.dev`.

Stack: Vite · React · TypeScript · Tailwind · React Router · Supabase (Postgres + Auth + Storage).

## Architecture

- **Static SPA** built by Vite, served by GitHub Pages from a CNAME-mapped subdomain.
- **Supabase Postgres** holds three tables: `profile` (single row), `links`, `clicks`.
- **Supabase Auth (Google)** handles sign-in. Admin allowlist is the `admin_emails` table; the SQL function `is_admin()` checks the JWT email against it.
- **Row-Level Security** lets the public read profile/links and insert clicks; only admins can write.
- **Supabase Storage** holds uploaded hero images in a public `hero` bucket.

There is no backend server. The browser talks directly to Supabase.

## Local setup

```bash
npm install
cp .env.local.example .env.local
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY
npm run dev   # http://localhost:5173
```

## Supabase setup (one-time)

1. Create a project at [supabase.com](https://supabase.com).
2. **SQL Editor → New query** → paste the contents of [`supabase/schema.sql`](supabase/schema.sql) → Run. This creates tables, RLS policies, the storage bucket, and seeds the admin allowlist with `deraj7msd@gmail.com` (edit the SQL if you want different/more emails).
3. **Authentication → Providers → Google** → toggle on. Copy the callback URL it shows (e.g. `https://<ref>.supabase.co/auth/v1/callback`).
4. **Google Cloud Console → APIs & Services → Credentials** → either create a new OAuth client or edit the existing one:
   - Authorized redirect URIs: paste the Supabase callback from step 3
   - Authorized JavaScript origins: `https://linktree.derajyojith.dev`, `http://localhost:5173`
5. Back in Supabase **Authentication → Providers → Google** → paste the Client ID + Secret → Save.
6. **Authentication → URL Configuration**:
   - Site URL: `https://linktree.derajyojith.dev`
   - Additional redirect URLs: `https://linktree.derajyojith.dev/studio/dashboard, http://localhost:5173/studio/dashboard`

## Deploy to GitHub Pages (subdomain)

DNS (one-time per host account — already done for the `derajyojith.dev` apex; this is the per-subdomain step):

1. In your DNS provider, add a CNAME record:
   - Name: `linktree`
   - Value: `oneautumnleef.github.io`
   - TTL: 300

GitHub repo settings:

2. **Settings → Pages → Source = "GitHub Actions"**.
3. **Settings → Pages → Custom domain = `linktree.derajyojith.dev`** → Save. (Allowed because it's a subdomain — different from the apex claimed by your User Pages repo.)
4. **Settings → Secrets and variables → Actions → New repository secret**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`

Push to `main`. The workflow ([.github/workflows/main.yml](.github/workflows/main.yml)) runs `npm ci && npm run build` with the secrets injected and deploys `dist/` to Pages. ~2 minutes.

The `public/CNAME` file ensures the deployed artifact carries the custom domain.

## Studio capabilities

`/studio/dashboard` (Google sign-in required, email allowlisted):

- **Profile** — name, role, location tag, hero image (URL or upload to Supabase Storage), socials, footer line.
- **Links** — title, URL, enabled/featured toggles, reorder, add/remove.
- **Analytics** — totals (all / 30d / 7d) + per-link counts from the `clicks` table.
- **Settings** — vertical-list vs horizontal-pills layout; GA4 measurement ID.

## Adding more admins

```sql
insert into public.admin_emails (email) values ('partner@example.com');
```

Run in Supabase SQL Editor. Effective immediately, no redeploy.

## Design contract

- White comes in exactly four opacities: 100%, 70%, 40%, 30%.
- Background `#0a0a0a`, never pure black.
- Two typefaces: Inter (grotesk) for everything readable, JetBrains Mono for metadata.
- Animations: 400 ms with `cubic-bezier(0.16, 1, 0.3, 1)`.
- Hero: 1.02 → 1 scale over 1200 ms on load.
- No glass, no gradients (except the 120 px hero fade), no glow.
