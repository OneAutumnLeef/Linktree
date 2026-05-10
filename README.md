# Editorial Linktree

Photo-first, deeply restrained personal links page. Single-screen mobile (390×844),
hidden admin studio, Google sign-in via Supabase Auth, click tracking in Postgres + GA4.
Built as a static SPA — no backend server, deploys anywhere static (GitHub Pages, Vercel,
Cloudflare Pages, S3, etc.).

**Stack:** Vite · React · TypeScript · Tailwind · React Router · Supabase (Postgres + Auth + Storage)

## Why this exists

Most link-in-bio pages are loud. This one assumes the photograph does most of the work
and everything else stays whisper-quiet. Four white opacities (100/70/40/30), a single
grotesk and a single mono, no gradients or glow, all motion on the same 400 ms easing.
The hero exhales into place on load and never fights for attention again.

## Architecture

- Static SPA. Browser talks directly to Supabase, no API server in between.
- Postgres tables: `profile` (single row), `links`, `clicks`, `admin_emails`.
- Row-Level Security: public reads `profile` and `links`, anyone can insert into `clicks`,
  only signed-in admins can write. Admin check is a SQL function `is_admin()` that
  matches the JWT email against the `admin_emails` allowlist.
- Supabase Auth (Google OAuth) for the studio.
- Supabase Storage for uploaded hero images.

## Quick start

### 1. Clone and install

```bash
git clone <this-repo>
cd <this-repo>
npm install
```

### 2. Set up Supabase

Create a project at [supabase.com](https://supabase.com), then:

1. **SQL Editor → New query** → paste [`supabase/schema.sql`](supabase/schema.sql) → **Run**.
   This creates the tables, RLS policies, the `hero` storage bucket, and seeds initial data.
2. **Edit `admin_emails`**: `supabase/schema.sql` ships with a placeholder admin email.
   Either edit the placeholder before running, or run this in the SQL Editor:
   ```sql
   delete from public.admin_emails;
   insert into public.admin_emails (email) values ('your-email@example.com');
   ```
3. **Authentication → Providers → Google** → toggle on. Note the callback URL.
4. In **Google Cloud Console → Credentials**, create an OAuth 2.0 Web client. Add the
   Supabase callback under Authorized redirect URIs and your prod + localhost origins
   under Authorized JavaScript origins.
5. Paste the Google Client ID + Secret back into Supabase.
6. **Authentication → URL Configuration**: set Site URL to your production URL and add
   the same plus `http://localhost:5173/**` under Additional Redirect URLs.

### 3. Local dev

Copy `.env.local.example` to `.env.local` and fill in:

```
VITE_SUPABASE_URL=https://<your-project>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxx
VITE_LOGO_URL=https://example.com/logo.png      # optional, for favicon + OG image
VITE_SITE_URL=https://your-domain.example.com   # optional, used in og:url
```

Then:

```bash
npm run dev
```

Open http://localhost:5173 for the public page, http://localhost:5173/studio to sign in.

### 4. Deploy

This repo includes a [GitHub Actions workflow](.github/workflows/main.yml) that builds and
publishes to GitHub Pages on every push to `main`. Other static hosts (Vercel, Netlify,
Cloudflare Pages) work too — `npm run build` outputs a static `dist/` directory.

For GitHub Pages with a custom domain:

1. **Repo → Settings → Pages → Source = "GitHub Actions"**.
2. **Repo → Settings → Pages → Custom domain** → enter your domain. (For a sub-path on a
   user-pages repo, see the Vite `base` setting in `vite.config.ts`.)
3. **Repo → Settings → Secrets and variables → Actions** → add:
   - `VITE_SUPABASE_URL` (required)
   - `VITE_SUPABASE_PUBLISHABLE_KEY` (required)
   - `VITE_LOGO_URL` (optional, for favicon + share preview)
   - `VITE_SITE_URL` (optional, used in og:url)
   - `CUSTOM_DOMAIN` (only if using a custom domain — value is the bare hostname,
     e.g. `links.example.com`, no scheme. The workflow writes this to `dist/CNAME`
     so GitHub Pages routes the domain correctly. No CNAME file is committed.)
4. Push.

## Studio

`/studio` (sign in) → `/studio/dashboard` (admin):

- **Profile** — name, role, location tag, hero image (URL or upload to Supabase Storage),
  social glyphs, footer line.
- **Links** — title, URL, enabled/featured toggles, reorder, add/remove.
- **Analytics** — totals (all / 30d / 7d) + per-link counts from the `clicks` table.
- **Settings** — vertical-list vs. horizontal-pills layout; GA4 measurement ID.

The studio is unlinked from the public page. To get in, type the URL.

## Adding more admins

```sql
insert into public.admin_emails (email) values ('partner@example.com');
```

Run in Supabase SQL Editor. Effective immediately, no redeploy.

## Customizing the look

The design contract lives in [`src/index.css`](src/index.css) and the components under
[`src/components/`](src/components/):

- White comes in exactly four opacities: 100%, 70%, 40%, 30%. Don't use values between.
- Background is `#0a0a0a`, never pure black.
- Two typefaces only: Inter (grotesk) for everything readable, JetBrains Mono for metadata.
- All animations: 400 ms with `cubic-bezier(0.16, 1, 0.3, 1)`.
- Hero image scales 1.02 → 1 over 1200 ms on load.
- The single decorative flourish is the 1×24 px notebook margin mark beside the name.

If something starts asking for attention, remove it.

## Tech notes

- **Time displayed in the hero** is Asia/Kolkata by default. Change the `TIMEZONE`
  constant in [`src/components/Hero.tsx`](src/components/Hero.tsx) to your zone.
- **Layout switch** (vertical list vs. horizontal pills) is admin-controlled in
  Studio → Settings, persisted to the `profile.layout` column.
- **Click tracking** is dual-layer: every link click inserts a row into `clicks` *and*
  fires a `link_click` event via GA4 (if `ga_id` is set). Studio analytics reads the
  Postgres table; GA gives you the broader funnel view if you want it.

## License

MIT. Use it, fork it, replace the copy, change everything. Just don't pretend the
photograph isn't doing the work.
