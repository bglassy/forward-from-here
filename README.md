# Forward From Here

Recovered source rebuilt for GitHub and Cloudflare Pages. Design, copy, images, six post records, About text and editor workflow come from uploaded PHP archives and ordered patches.

## Cloudflare Pages

- Framework preset: **Astro**
- Build command: `npm run build`
- Output directory: `dist` (Astro Cloudflare adapter places the Worker and client assets beneath it)
- Root directory: `/` when this repository is the Pages project root

No R2 bucket is required; images are in `public/assets/img`. No D1 UUID is hard-coded.

### Database (one time)

1. Cloudflare **Workers & Pages → D1 SQL Database**: create `forward-from-here`.
2. Pages project **Settings → Bindings → Add → D1 database**: variable name `DB`; choose `forward-from-here`; save and redeploy.
3. Apply migrations in order from an authenticated terminal:

```powershell
npx wrangler d1 migrations apply forward-from-here --remote
```

If Wrangler cannot resolve that DB name, open the database **Console**, run `migrations/0001_initial.sql`, then `migrations/0002_restore_original_site.sql`. `0002` restores five published reflections, one draft, original settings and About page; there are no subscriber records in the archive.

### Cloudflare variables and secrets

Pages → **Settings → Variables and Secrets** (Production, and Preview if used):

| Name | Type | Value |
|---|---|---|
| `ADMIN_PASSWORD` | Secret | Choose a new strong admin password |
| `SITE_ACCESS_CODE` | Secret | Choose a new private-site access code |
| `SESSION_SECRET` | Secret | Random value, at least 32 characters |
| `SITE_URL` | Variable | `https://forwardfromhere.space` |
| `ADMIN_EMAIL` | Variable | Your admin contact email |
| `EMAIL_FROM` | Variable | Verified Resend sender, e.g. `Forward From Here <hello@forwardfromhere.space>` |
| `RESEND_API_KEY` | Secret, optional | Newly generated Resend API key |

The PHP archive includes an old Resend API key and unsubscribe signing secret. They are deliberately excluded. Revoke the old Resend key and use a new one. `SESSION_SECRET` signs replacement unsubscribe links. Without `RESEND_API_KEY`, subscriber storage works but email sending is disabled. Subscription is single opt-in: a valid email is active immediately and gets a best-effort welcome email when Resend is configured.

## Automatic deployment

After setup, push files to the GitHub repository connected to Pages. A push to its production branch automatically builds and deploys. DNS and custom domains are untouched by this project. When ready, connect `forwardfromhere.space` and `www.forwardfromhere.space` in Pages → **Custom domains**.

## Admin and routes

Open `/admin/` and sign in with `ADMIN_PASSWORD`. Admin supports reflection CRUD/publishing, About editing, site privacy/display settings, subscriber unsubscribe/removal/CSV export, test mail and one-time newsletter sends for published reflections.

The archived site was private. Visit `/unlock.php` with the new `SITE_ACCESS_CODE`. To make it public, admin **Settings** → turn off **Keep site private behind access code**.

Astro pages: `/`, `/about.php`, `/post.php?slug=...`, `/admin/`. Pages Functions: `/api/*`, `/subscribe.php`, `/unsubscribe.php`, `/unlock.php`. Migrations are in `migrations/`; original assets are in `public/assets/`.

`src/data_original.json` provides first-render copy; D1 migration seeds the recovered data for runtime edits. User post text is rendered as text, not executable HTML.

## Local checks

Node.js 22.23.4+:

```powershell
npm install
npm run check
npm test
npm run build
```

Never commit live values or `.dev.vars`. Passwords documented in the old archive are not reused. R2 media upload is not included because the recovered source used local static files. No DNS change or production publish was performed.


