# Cloudflare Workers migration plan

Target: move `jacobc-official-website` from Vercel to **Cloudflare Workers + Static Assets** (not Pages).

---

## 1. Current state (audit result)

**The site is not 100% static.** It is mostly static, with one server route.

| Area | Detail | Cloudflare impact |
| :--- | :--- | :--- |
| Pages | `index`, `track-record`, `resume`, `404` are prerendered HTML | Served as static assets |
| `src/pages/robots.txt.ts` | `prerender = true`, so it is a static file | No change |
| `src/pages/api/contact.ts` | `prerender = false`, runs on request, sends mail with Resend | Needs the Cloudflare adapter (a Worker) |
| Emails | `@react-email/render` + `react-dom/server` in the Worker | Main runtime risk — test first |
| Rate limit | In-memory `Map` in the route | Does not work across Worker instances — must change |
| Client IP | Reads `x-vercel-forwarded-for` | Must read `CF-Connecting-IP` |
| Canonical URL | `process.env.VERCEL_PROJECT_PRODUCTION_URL` in `astro.config.mjs` | Must come from a `wrangler` var |
| Version label | `process.env.VERCEL_GIT_COMMIT_REF` in `src/lib/version.ts` | Must come from a `wrangler` var |
| Analytics | `@vercel/analytics/astro` in `Layout.astro`, CSP allows `va.vercel-scripts.com` | Replace with Cloudflare Web Analytics |
| Redirects / headers | `vercel.json` | Port to `public/_redirects` and `public/_headers` |
| Adapter | `@astrojs/vercel@11` | Replace with `@astrojs/cloudflare@14` (Astro 7) |

So the static files can go up as static assets, but `/api/contact` forces a Worker. Do not plan a "static only" cutover unless the contact form is dropped.

---

## 2. Target architecture

- One Worker per environment: `jacobc-website-staging` and `jacobc-website-prod`.
- Prerendered HTML, `_astro/*`, images and `public/*` are uploaded as static assets. The Worker only runs `/api/contact`.
- Custom domains: `dev.jacobc.co.za` (staging), `www.jacobc.co.za` (production). `jacobc.co.za` redirects to `www` with a Cloudflare Redirect Rule (or a Worker route).
- `dev` and `master` stay the release branches. CI builds and deploys per branch.

---

## 3. Phases

### Phase 0 — Branch and baseline (half a day)

1. `git switch -c chore/cloudflare-migration`.
2. Record the current Vercel build output as the visual baseline (saved screenshots of the four pages).
3. Run `bun test` and `bun run lint`. Both must pass before any change.

### Phase 1 — Adapter swap (half a day)

1. `bun remove @astrojs/vercel`.
2. Remove the `vercel` import and the `adapter: vercel()` call from `astro.config.mjs`.
3. `bun add @astrojs/cloudflare@14` and `bun add -d wrangler`.
4. Add `adapter: cloudflare()` and `session: false` (the site uses no Astro sessions, so no KV namespace is created).
5. Add `wrangler.jsonc`:
   ```jsonc
   {
     "$schema": "./node_modules/wrangler/config-schema.json",
     "name": "jacobc-website-staging",
     "main": "@astrojs/cloudflare/entrypoints/server",
     "compatibility_date": "2026-12-10",
     "compatibility_flags": ["nodejs_compat", "global_fetch_strictly_public"],
     "assets": { "binding": "ASSETS", "directory": "./dist" },
     "observability": { "enabled": true }
   }
   ```
6. Build once: `bun run build`. The Worker must land in `dist` and the prerendered pages must stay static.

**Risk to settle here:** `@react-email/render` and `react-dom/server` must run in the Workers runtime. If the build or the preview fails on `node:` imports, use one of these fallbacks:
- Import `render` from `@react-email/render` with plain text and HTML kept as they are, and keep `nodejs_compat` on.
- Or drop `@react-email/render` and build the email as a template string. This removes the React dependency from the Worker and is the most reliable option.

### Phase 2 — Runtime code changes (one day)

1. **`src/pages/api/contact.ts`**
   - Read the client IP from `CF-Connecting-IP`, then `clientAddress`. Remove `x-vercel-forwarded-for`.
   - Replace the in-memory `Map` rate limit. Options, in order of cost:
     - Cloudflare **Rate Limiting binding** (`ratelimits` in `wrangler.jsonc`) — built in, no storage.
     - **KV** namespace with a 15-minute TTL per IP.
     - A **Durable Object** if strict counters are needed.
   - Keep the honeypot, the fill-time check, validation and the 415/422/429/405 responses the same, because `tests/contact.test.ts` covers them.
2. **`src/lib/send-contact-email.ts`** — no change to the Resend call. Secrets read from `astro:env/server` keep working through the adapter.
3. **`astro.config.mjs`**
   - Replace `VERCEL_PROJECT_PRODUCTION_URL` with `import.meta.env.SITE_URL` or a `wrangler` var. Fail the build when it is missing in a CI build, as today.
   - Change the allowed hostnames to `dev.jacobc.co.za`, `www.jacobc.co.za`, `jacobc.co.za` and the `workers.dev` name.
   - Delete the Vercel-only comments.
4. **`src/lib/version.ts`** — replace `VERCEL_GIT_COMMIT_REF` with `WORKERS_CI_BRANCH` (Workers Builds) or a `APP_BRANCH` var. Keep `formatAppVersion` and its test as they are.
5. **`src/layouts/Layout.astro`** — remove `<Analytics />` and the `@vercel/analytics` import. Add the Cloudflare Web Analytics beacon after the cutover, once a Web Analytics site exists.
6. **`package.json` scripts**
   - `"preview": "astro build && astro preview"`
   - `"deploy": "astro build && wrangler deploy"`
   - `"cf-typegen": "wrangler types"`

### Phase 3 — Port Vercel config (two hours)

1. **`public/_redirects`** — copy all ten `vercel.json` redirects. Keep them 301:
   ```
   /about            /#experience     301
   /services         /#capabilities   301
   /services/*       /#capabilities   301
   /portfolio        /track-record    301
   /portfolio/*      /track-record    301
   /blog             /#faq           301
   /blog/*           /#faq           301
   /experience/*     /#experience     301
   /contact          /#contact       301
   /resume-v1        /resume          301
   /sitemap.xml      /sitemap-index.xml  301
   ```
   The last line was a `rewrite` on Vercel. A redirect is correct on Cloudflare and keeps the crawler-visible URL. Check in Search Console afterwards.
2. **`public/_headers`**
   ```
   /_astro/*
     Cache-Control: public, max-age=31536000, immutable

   /*
     Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
     X-Content-Type-Options: nosniff
     X-Frame-Options: DENY
     Referrer-Policy: strict-origin-when-cross-origin
     Cross-Origin-Opener-Policy: same-origin
     Permissions-Policy: camera=(), microphone=(), geolocation=()
     Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://cloudflareinsights.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'
   ```
   `frame-ancestors` and `X-Frame-Options` do not apply to Worker responses, so set them at the zone level too (Transform Rules) if they must hold on `/api/*`.
3. Delete `vercel.json`. Remove `@vercel/analytics` and `.vercel/` handling from `.gitignore`.
4. `.gitignore`: add `.wrangler/`, `.dev.vars*`, `worker-configuration.d.ts` (or commit the generated types — pick one and write it down).

### Phase 4 — Local verification (half a day)

1. `bun test` — the contact, site and resume tests must still pass.
2. `bun run lint` — `astro check` clean.
3. `bun run preview` — Astro 7 runs preview in the background; stop it with `astro preview stop`. Check:
   - all four pages render with the same content and canonicals,
   - `/sitemap-index.xml` and `/sitemap.xml` respond,
   - `/api/contact` returns 415, 422, 200 and 429 as before,
   - a real message arrives in the inbox (use a test `RESEND_API_KEY` in `.dev.vars`),
   - `X-Frame-Options` and CSP headers are present.
4. `bunx wrangler dev` — confirms the Worker runs in the real runtime, including the email render.

### Phase 5 — Cloudflare setup (one hour)

1. Create the two Workers. Connect the Git repo with Workers Builds: `dev` → staging Worker, `master` → production Worker.
2. Build command: `bun run build`. Deploy command: `bunx wrangler deploy`. Set `SITE_URL` as a plain var per environment.
3. Set secrets per Worker: `bunx wrangler secret put RESEND_API_KEY`, and `CONTACT_FROM_EMAIL` and `SENDER_NAME` if they are used. Values are never committed.
4. Add custom domains: `dev.jacobc.co.za` to staging, `www.jacobc.co.za` to production. Add a Redirect Rule for `jacobc.co.za` → `www.jacobc.co.za` (301, keep path).
5. Update `.github/workflows/ci.yml` only if CI should deploy too. Recommended: keep CI as build-and-test, and let Workers Builds deploy.

### Phase 6 — Cutover (one hour)

1. Verify staging on `dev.jacobc.co.za` against the Phase 0 baseline.
2. Switch DNS for `www` and `dev` to the Worker routes. Keep the Vercel project and its deployment live, not deleted.
3. Send a real inquiry through the production form and confirm delivery.
4. Check `curl -sI https://www.jacobc.co.za/api/contact` and the HSTS header.
5. Update `README.md`, `AGENTS.md` and `.cursorrules` (hosting = Cloudflare Workers) and `.agents/environment.json` if it names Vercel.
6. After two weeks of stable traffic, remove the Vercel project and the `@vercel/*` leftovers.

### Phase 7 — Rollback

Keep the Vercel project and DNS records until Phase 6 step 6. To roll back, point `www` and `dev` back to Vercel. No code revert is needed.

---

## 4. Environment variables

| Name | Where | Purpose |
| :--- | :--- | :--- |
| `SITE_URL` | `wrangler.jsonc` var, per environment | Canonicals, OG URLs, sitemap |
| `APP_BRANCH` | `wrangler.jsonc` var | Version label (`v2.3.0 (dev)`) |
| `RESEND_API_KEY` | `wrangler secret` | Contact form |
| `CONTACT_FROM_EMAIL` | `wrangler secret` (optional) | From address override |
| `SENDER_NAME` | `wrangler secret` (optional) | From display name |

`.dev.vars` (gitignored) holds the same keys for local `wrangler dev`.

---

## 5. Risks

| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| `@react-email/render` fails in workerd | Contact form returns 500 | Test in Phase 1; fall back to a plain HTML string template |
| In-memory rate limit is per Worker instance | Spam protection is weaker | Rate Limiting binding or KV |
| `sitemap.xml` rewrite becomes a redirect | Search Console sees a 301 | Resubmit `sitemap-index.xml`; keep `/sitemap.xml` 301 |
| CSP blocks the CF analytics beacon | No analytics data | CSP already includes `static.cloudflareinsights.com` in Phase 3 |
| Workers Builds uses Node 22 | Build fails on older Node | Build is Bun-based; confirm Bun is available in the build image |
| Zone-level security headers differ from `_headers` | Missing headers on API responses | Transform Rule at the zone |

---

## 6. Done when

- `bun test`, `bun run lint` and `bun run build` pass on the migration branch.
- Staging on `dev.jacobc.co.za` matches the baseline and the form delivers mail.
- Production `www.jacobc.co.za` serves from Cloudflare, `jacobc.co.za` redirects, all ten legacy paths still resolve.
- `vercel.json` and `@vercel/*` are gone from the repo; docs name Cloudflare.
