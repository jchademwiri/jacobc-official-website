# Cloudflare Workers Static Assets Migration Plan

Target: deploy `jacobc-official-website` as static Astro output on Cloudflare Workers Static Assets.

Production hostname: `jacobc.co.za`

Staging hostname: `dev.jacobc.co.za`

## 1. Current architecture

The website is 100% static after the contact form is disabled.

| Area | Status | Deployment treatment |
| :--- | :--- | :--- |
| Page routes | Prerendered by Astro | Upload with static assets |
| `robots.txt` | Prerendered | Upload as a static file |
| Sitemap | Generated during build | Upload under `dist/` |
| Contact form | Enabled via Apex Cloud `POST /external` | Submits JSON with `x-site-key` + `_hp` honeypot |
| Resend implementation | Centralized in `apex-cloud` | No Resend secret required in this static repo |
| Vercel adapter | Removed | No server bundle or Vercel analytics |
| Redirects | Cloudflare `_redirects` | Applied by static asset hosting |
| Headers | Cloudflare `_headers` | Applied by static asset hosting |

The form implementation is preserved at `src/pages/api/contact.ts.disabled`. It must not be restored without a security and deployment review.

## 2. Target architecture

- Build output: `dist/`
- Hosting: Cloudflare Workers Static Assets
- Configuration: `cloudflare.config.ts` (`cf` CLI)
- Production Worker: `jacobc-official-website`
- Production domain: `jacobc.co.za`
- Staging domain: `dev.jacobc.co.za`
- Source branches: `dev` for staging, `master` for production
- Contact handling: external centralized Apex Cloud form API (`POST /external`)

## 3. Build variables

Configure variables in Cloudflare Workers Builds, not in `cloudflare.config.ts`:

| Name | Production | Staging |
| :--- | :--- | :--- |
| `SITE_URL` | `https://jacobc.co.za` | `https://dev.jacobc.co.za` |
| `APP_BRANCH` | `master` | `dev` |
| `PUBLIC_FORM_API_URL` | `https://api.apexwebsolutions.co.za/external` | `https://api.apexwebsolutions.co.za/external` |
| `PUBLIC_SITE_KEY` | `apx_...` | `apx_...` |

`astro.config.mjs` rejects a missing `SITE_URL` for CI builds. Local builds may fall back to `http://localhost:4321`.

## 4. Cloudflare setup

1. Create or select the `jacobc-official-website` Worker project.
2. Connect the GitHub repository.
3. Set build command:

   ```sh
   bun run build
   ```

4. Set deploy command:

   ```sh
   npx cf deploy ./dist
   ```

5. Set preview command:

   ```sh
   npx cf dev
   ```

6. Add `SITE_URL` and `APP_BRANCH` separately for production and staging environments.

## 5. DNS and cutover

1. Add `jacobc.co.za` to Cloudflare and activate the zone.
2. Attach production to `jacobc.co.za`.
3. Attach staging to `dev.jacobc.co.za`.
4. Redirect `www.jacobc.co.za` to `jacobc.co.za`, preserving the path.
5. Preserve Microsoft 365 MX, SPF, DKIM, DMARC, autodiscover and verification records.
6. Set website records to proxy through Cloudflare only after the deployment is verified.
7. Keep MX, DKIM and DMARC records as DNS-only records.

## 6. Validation

Before deployment:

- `bun test`
- `bun run lint`
- `bun run build`
- Verify `POST /external` form flow on `dev.jacobc.co.za` and `jacobc.co.za`

After deployment:

- Verify `jacobc.co.za`
- Verify `dev.jacobc.co.za`
- Verify `www.jacobc.co.za` redirects to `jacobc.co.za`
- Verify sitemap and robots output
- Verify legacy redirects
- Verify security headers
- Verify the contact form overlay and direct email/phone links
- Verify no `/api/contact` submission endpoint or Resend request is exposed

## 7. Rollback

Keep the Vercel deployment or DNS backup until production is stable.

To roll back DNS, restore the previous nameservers or Worker/custom-domain routing. Code rollback can be performed through the normal GitHub/Cloudflare deployment history.
