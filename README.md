# Forward From Here

A lightweight Astro and TypeScript rebuild of the Forward From Here blog for Cloudflare Pages, Pages Functions, D1 and optional R2. The public domain was not reachable during reconstruction and no source archives or matching GitHub repository were found in the available workspace/account. This project therefore restores the recoverable structure and features, not the original byte-for-byte design, post copy or photographs. The sample homepage notes are clearly starter copy and should be replaced with approved original writing.

## Stack

- Static Astro output, with Cloudflare Pages Functions for API routes
- Cloudflare D1 for posts and subscriber records
- Optional Cloudflare R2 bucket binding for media (uploads are not part of the starter admin UI)
- Resend API for subscriber welcome mail (optional secret)
- Secure signed admin session in an HttpOnly, Secure-on-HTTPS, SameSite=Strict cookie
- Plain text post bodies, rendered as text; no user-supplied HTML execution

## Run locally

1. Install Node.js 22.23.4+ and npm.
2. Run `npm install`.
3. To preview static pages, use `npm run dev`. For Pages Functions with local D1, create a local DB with Wrangler, set its ID in `wrangler.jsonc`, then apply `npx wrangler d1 migrations apply forward-from-here --local`.
4. Set local secrets in `.dev.vars` and run `npm run preview`. Never commit `.dev.vars`.

The local D1 binding uses Wrangler's local storage. `npm run build` creates the static `dist` output and includes Pages Functions from `functions/`.

## Deploy to Cloudflare

1. Import the repo in Cloudflare Pages and set build command `npm run build`, output directory `dist`, production branch `main`.
2. In the Pages project, create and bind a D1 database named `DB`; apply the checked-in `migrations/0001_initial.sql` once with `npx wrangler d1 migrations apply forward-from-here --remote` after setting the database ID in `wrangler.jsonc`.
3. Add `ADMIN_PASSWORD`, `SESSION_SECRET`, `ADMIN_EMAIL`, `EMAIL_FROM`, and optionally `RESEND_API_KEY` as Pages production variables/secrets. This is a one-time setup; pushes to GitHub automatically build and deploy.
4. Add the custom domain in Pages > Custom domains and follow Cloudflare's prompts. That connects routing and DNS through Cloudflare; no application code deployment command is needed after repository connection.
5. Optionally bind an R2 bucket named `MEDIA` from Settings > Bindings.

The current `wrangler.jsonc` contains a placeholder D1 ID for local tooling and migration commands. Cloudflare quotas and free allowances can change; check current account limits. D1 and Pages Functions are available on Cloudflare plans subject to account limits. Resend delivery and R2 usage may have separate limits/pricing.

## Admin and publishing

Open `/admin`, sign in with the `ADMIN_PASSWORD` secret (the email field is a username hint; only the configured password is checked). Create drafts or publish posts, edit by selecting a post, delete posts, review subscribers, remove individual addresses and export a CSV. Post content is rendered as plain text to avoid HTML injection. Cover images may point to an absolute local path such as `/media/cover.jpg`; place media in public assets or wire an upload endpoint to the optional R2 binding before use.

The subscriber form is single opt-in: an address is stored immediately, and an optional welcome email is sent. There is no confirmation link or bulk newsletter campaign sender in this rebuild. Manual unsubscribe requests can be handled by removing the address in the admin dashboard. Add a visible privacy/unsubscribe policy before collecting real addresses.

## API

- `POST /api/subscribe` `{ "email": "..." }`
- `POST /api/admin/login` `{ "password": "..." }`
- `POST /api/admin/logout`
- `GET, POST /api/admin/posts`
- `PUT, DELETE /api/admin/posts/:id`
- `GET /api/admin/subscribers`
- `DELETE /api/admin/subscribers/:id`

Admin state-changing routes require the signed session and reject cross-origin requests. Add Cloudflare rate limiting/Turnstile at the edge before exposing login/subscription publicly. Configure `SITE_URL`, admin contact email, sender identity and privacy text for the real launch.

## Checks

`npm test`, `npm run check`, and `npm run build` validate the starter. Connect the Git repository and custom domain after content and secrets are ready.

## Recoverable historical details

The referenced conversation lists old archive names: `forward-from-here-selfhosted.zip`, `forward-from-here-selfhosted-v2.zip`, `forward-from-here-newsletter-update.zip`, and `forward-from-here-single-optin-update.zip`. The prior response explicitly said those archives were not available. The same conversation describes the earlier site as PHP 8.1+, filesystem-based storage, custom admin, post CRUD, single-opt-in newsletters and a full-screen silhouette hero. Those are historical claims from the conversation, not independently verified source artifacts.
