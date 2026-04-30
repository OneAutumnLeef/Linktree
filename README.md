# Editorial Linktree

A photo-first, deeply restrained personal links page. Single-screen mobile (390×844)
with a hidden admin studio at `/studio` (Google sign-in, single-email allowlist) and
Google Analytics 4 integration.

Stack: Next.js 14 (App Router) · TypeScript · Tailwind · JSON-file storage · NextAuth (Google OAuth).

## Setup

### 1. Install

```bash
npm install
```

### 2. Generate a session secret

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Copy the hex string — you'll paste it into `.env.local` in step 4.

### 3. Create Google OAuth credentials

1. Go to https://console.cloud.google.com/apis/credentials.
2. Pick or create a project. (If asked, configure the OAuth consent screen — set User type to **External**, app name "Linktree Studio", your email as support email. You can leave it in Testing mode and add your own email under Test users.)
3. Click **Create Credentials → OAuth client ID → Web application**.
4. Under **Authorized redirect URIs**, add:
   - `http://localhost:3000/api/auth/callback/google`
   - (later, when deploying) `https://YOUR-DOMAIN/api/auth/callback/google`
5. Copy the **Client ID** and **Client Secret**.

### 4. Configure `.env.local`

```bash
cp .env.local.example .env.local
```

Edit it:

```
NEXTAUTH_SECRET=<the hex string from step 2>
GOOGLE_CLIENT_ID=<from step 3>
GOOGLE_CLIENT_SECRET=<from step 3>
ADMIN_EMAIL=your.email@gmail.com
```

`ADMIN_EMAIL` accepts a comma-separated list if you want multiple admins:
`ADMIN_EMAIL=you@gmail.com,partner@gmail.com`. Any other Google account that
tries to sign in is rejected.

### 5. Run

```bash
npm run dev
```

- Public page: http://localhost:3000/
- Studio login: http://localhost:3000/studio (click "Continue with Google")

## Studio capabilities

`/studio/dashboard` (after sign-in):

- **Profile** — name, role, location tag, hero image (URL or upload), socials, footer.
- **Links** — title, URL, enabled/featured toggles, reorder, add/remove.
- **Analytics** — totals (all / 30d / 7d) and per-link click counts from `data/clicks.json`.
- **Settings** — switch between Option B (vertical list) and Option A (horizontal pills); set GA4 ID.

## Analytics

Two layers, both fire on every link click:

1. **Internal counter** — `POST /api/track` writes to `data/clicks.json`.
2. **Google Analytics 4** — if a GA ID is set, a `link_click` event is sent with `link_id`, `link_title`, `link_url`.

GA pageviews are sent automatically.

## Data files (gitignored, persisted on disk)

- `data/profile.json` — profile, socials, GA ID, layout choice
- `data/links.json` — link list
- `data/clicks.json` — click event log (capped at 10k events)
- `public/uploads/` — uploaded hero images

## Production

```bash
npm run build
npm start
```

Set these env vars in your host:

- `NEXTAUTH_SECRET`, `NEXTAUTH_URL` (e.g. `https://links.you.com`)
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- `ADMIN_EMAIL`

Add the production redirect URI to your Google OAuth client:
`https://links.you.com/api/auth/callback/google`.

The studio path is not linked from the public page and is `noindex,nofollow`.
JSON storage means edits don't survive ephemeral filesystems (e.g. Vercel) —
prefer Railway/Fly.io with a persistent volume mounted at `/app/data` and
`/app/public/uploads` if you want studio edits to stick.

## Design contract

- White comes in exactly **four** opacities: 100%, 70%, 40%, 30%.
- Background `#0a0a0a`, never pure black.
- Two typefaces: Inter (grotesk) for everything readable, JetBrains Mono for metadata.
- All animations: 400 ms with `cubic-bezier(0.16, 1, 0.3, 1)`.
- Hero image: 1.02 → 1 scale over 1200 ms on load.
- No glass, no gradients (except the 120 px hero fade), no glow.
