# Forward From Here R2

Recovered source rebuilt for GitHub and Cloudflare Pages using the uploaded PHP archives and update patches. It preserves the original design, copy, six post records, About page and admin workflow.

## Pages build settings

The Cloudflare project should use:

- Framework preset: **Astro**
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/` when this repository is the project root

Push the source to the GitHub repository connected to Pages; Cloudflare builds and deploys on each push. There is no Wrangler config file in this Pages project. No Wrangler terminal command is needed for deploying the site. No R2 bucket is needed; images live in `public/assets/img`.

## One-time D1 setup (dashboard only)

D1 is the database for posts and subscribers. Cloudflare does not create its tables or import the original content automatically just because the app code is deployed. This setup is done once:

1. In Cloudflare, open **Workers & Pages → D1 SQL Database → Create database**. Name it `forward-from-here`.
2. Open the Pages project → **Settings → Bindings → Add → D1 database**. Set variable name `DB`, choose `forward-from-here`, save, and let Pages redeploy.
3. Open **D1 → forward-from-here → Console**. Open `migrations/0001_initial.sql` from this repository, copy the whole file into the Console, and run it.
4. In the same Console, run the whole `migrations/0002_restore_original_site.sql` file. This seeds the five published reflections, one draft, original settings and About text. Subscriber records were not in the ZIPs, so none are imported.

This is why there is a one-time database step: the app needs a place to save posts/subscribers, and an empty D1 database has no tables or original content yet. You can use the Cloudflare dashboard Console; the Wrangler command in previous instructions was just an alternate way to run these same SQL files from a terminal.

## Cloudflare variables and secrets

In Pages → **Settings → Variables and Secrets**, add these for Production (and Preview if you use it):

| Name | Type | Value |
|---|---|---|
| `ADMIN_PASSWORD` | Secret | Choose a new strong admin password |
| `SITE_ACCESS_CODE` | Secret | Choose a new private-site access code |
| `SESSION_SECRET` | Secret | Random value with at least 32 characters |
| `SITE_URL` | Variable | `https://forwardfromhere.space` |
| `ADMIN_EMAIL` | Variable | Your admin contact email |
| `EMAIL_FROM` | Variable | Verified Resend sender, e.g. `Forward From Here <hello@forwardfromhere.space>` |
| `RESEND_API_KEY` | Secret, optional | Newly generated Resend API key |

The archives include an old Resend API key and unsubscribe signing secret. They are excluded from this repo; revoke the old Resend key and use a new one. `SESSION_SECRET` signs replacement unsubscribe links. Email delivery is disabled until `RESEND_API_KEY` is set and the sender domain is verified. Subscription is single opt-in: a valid email becomes active immediately.

## Admin and privacy

Open `/admin/` and sign in with `ADMIN_PASSWORD`. Admin supports creating/editing/publishing reflections, editing About text and display settings, managing/exporting subscribers, and sending newsletters when Resend is configured.

The recovered site starts private. Visit `/unlock.php` and enter the new `SITE_ACCESS_CODE`. To make it public, go to admin **Settings** and turn off **Keep site private behind access code**.

## Local development checks

Node.js 22.23.4 or newer:

```powershell
npm install
npm run check
npm test
npm run build
```

These local commands are optional for normal GitHub-to-Pages deployment. Passwords found or documented in the old PHP archive are not reused. No DNS change or production publish is performed by this source package.
