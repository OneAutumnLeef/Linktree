# Editorial Linktree

Photo-first, deeply restrained personal links page. Single-screen mobile (390×844),
hidden admin studio, Google sign-in, click tracking in Firebase + GA4.
Built as a static SPA with no backend server, so it deploys anywhere static (GitHub Pages,
Vercel, Cloudflare Pages, S3, etc.).

**Stack:** Vite · React · TypeScript · Tailwind · React Router · Firebase (Realtime Database + Auth)

## Why this exists

Most link-in-bio pages are loud. This one assumes the photograph does most of the work
and everything else stays whisper-quiet. Four white opacities (100/70/40/30), a single
grotesk and a single mono, no gradients or glow, all motion on the same 400 ms easing.
The hero exhales into place on load and never fights for attention again.

## Architecture

- Static SPA. The browser talks directly to Firebase; there is no API server.
- Everything lives under one node of a Realtime Database, `linktree/`:
  `profile` (one object), `links` (keyed by id), `clicks` (one entry per click).
- Database rules: anyone can read `profile` and `links` and add a click; only the admin
  can edit, read clicks, or delete anything. The admin is one Google email, written in the rules.
- Firebase Auth (Google) for the studio. The sign-in code loads only on `/studio`.
- Uploaded hero photos are shrunk in the browser and stored in the database as a data URL,
  since file storage is not on Firebase's free plan.

## Quick start

### 1. Clone and install

```bash
git clone <this-repo>
cd <this-repo>
npm install
```

### 2. Set up Firebase

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com)
   and add a Web app. Copy its config values.
2. **Build → Realtime Database → Create database.**
3. **Realtime Database → Rules**: paste the `linktree` block from
   [`firebase/database.rules.json`](firebase/database.rules.json) inside your `rules`,
   replace `you@example.com` (three places) with the Google account that should edit, and **Publish**.
4. **Build → Authentication → Sign-in method → Google** → enable.
5. **Authentication → Settings → Authorized domains** → add your production domain.

### 3. Local dev

Copy `.env.local.example` to `.env.local` and fill in the `VITE_FIREBASE_*` values, plus:

```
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
Cloudflare Pages) work too: `npm run build` outputs a static `dist/` directory.

For GitHub Pages with a custom domain:

1. **Repo → Settings → Pages → Source = "GitHub Actions"**.
2. **Repo → Settings → Pages → Custom domain** → enter your domain. (For a sub-path on a
   user-pages repo, see the Vite `base` setting in `vite.config.ts`.)
3. **Repo → Settings → Secrets and variables → Actions** → add:
   - the seven `VITE_FIREBASE_*` values (required)
   - `VITE_LOGO_URL` (optional, for favicon + share preview)
   - `VITE_SITE_URL` (optional, used in og:url)
   - `CUSTOM_DOMAIN` (only if using a custom domain: the bare hostname,
     e.g. `links.example.com`, no scheme. The workflow writes this to `dist/CNAME`
     so GitHub Pages routes the domain correctly. No CNAME file is committed.)
4. Push.

## Studio

`/studio` (sign in) → `/studio/dashboard` (admin):

- **Profile**: name, role, location tag, hero image (URL or upload), social glyphs, footer line.
- **Links**: title, URL, enabled/featured toggles, reorder, add/remove.
- **Analytics**: totals (all / 30d / 7d) + per-link counts from `linktree/clicks`.
- **Settings**: vertical-list vs. horizontal-pills layout; GA4 measurement ID.

The studio is unlinked from the public page. To get in, type the URL.

## Changing the admin

Edit the email in the three `auth.token.email == '...'` checks in your database rules and
publish. Effective immediately, no redeploy.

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
  Studio → Settings, saved as `linktree/profile/layout`.
- **Click tracking** is dual-layer: every link click adds an entry to `linktree/clicks`
  *and* fires a `link_click` event via GA4 (if `ga_id` is set). Studio analytics reads
  the database; GA gives you the broader funnel view if you want it.

## License

MIT. Use it, fork it, replace the copy, change everything. Just don't pretend the
photograph isn't doing the work.
