# Jacob Chademwiri - Official Executive Portfolio

Focused executive portfolio for **Jacob Chademwiri** - Procurement, Tender & Contract Manager based in Centurion, Gauteng, South Africa.

Built with [Astro 7](https://astro.build) and [Tailwind CSS v4](https://tailwindcss.com), tested with [Bun](https://bun.sh), and deployed on **Cloudflare Workers** (`@astrojs/cloudflare` + `cf` CLI).

## Project Structure

```text
/
├── public/                     # Static assets (favicons, manifest, og-image.png, llms.txt, CV DOCX)
│   ├── _headers                # Cloudflare security & cache headers (HSTS, CSP, immutable assets)
│   └── _redirects              # Legacy URL redirects
├── scripts/                    # OG image generation template and helper
├── src/
│   ├── actions/                # Self-contained Astro Actions (contact form submission)
│   ├── components/             # Nav, Footer, FeaturedTrackRecord, ContractPortfolio, CapabilitiesSection,
│   │                           # ExperienceSection, FaqSection, ContactSection, CvDownloadButton,
│   │                           # Schema, ThemeToggle, ScrollToTop
│   ├── data/
│   │   └── siteData.ts         # Single source of truth for profile, 16 contracts, experience, FAQs
│   ├── emails/
│   │   ├── ContactNotification.tsx  # Server-rendered React Email notification template
│   │   └── theme.ts            # Charcoal & Warm Bronze literal hex tokens for email clients
│   ├── layouts/
│   │   └── Layout.astro        # Shared page shell, SEO/OG metadata, JSON-LD, theme bootstrap
│   ├── lib/
│   │   ├── contact.ts          # Contact form validation, honeypot & anti-spam checks
│   │   ├── send-contact-email.ts # Resend email delivery integration
│   │   ├── site.ts             # Canonical contact and domain constants
│   │   └── version.ts          # Environment-aware app version label
│   ├── pages/
│   │   ├── index.astro         # Executive portfolio overview
│   │   ├── track-record.astro  # Full filterable 16-contract municipal portfolio
│   │   ├── resume.astro        # Print-optimized Web CV
│   │   ├── 404.astro           # Custom not-found page
│   │   └── robots.txt.ts       # Generated robots.txt referencing sitemap-index.xml
│   └── styles/
│       └── global.css          # Charcoal & Warm Bronze tokens (light/dark) + component styles
├── tests/                      # Bun unit & integrity tests (contact, resume/brand wall, site metadata)
├── astro.config.mjs            # Astro static output + @astrojs/cloudflare + sitemap
└── cloudflare.config.ts        # Cloudflare Workers config (staging/production split)
```

## Commands

Run all commands from the repository root:

| Command | Action |
| :------ | :----- |
| `bun install` | Install dependencies |
| `bun dev` | Start local dev server at `localhost:4321` |
| `bun test` | Run unit & brand-wall integrity tests |
| `bun run lint` | Type-check Astro & TypeScript with `astro check` |
| `bun run build` | Build production static assets + Worker bundle |
| `bun preview` | Preview the production build locally |
| `bun run preview:cloudflare` | Preview locally inside Cloudflare Workers runtime (`cf dev`) |
| `bun run deploy` | Build and deploy via `cf deploy` |

## Contact Form & Email Delivery

The contact form is **100% self-contained** using **Astro Actions** (`src/actions/`), **Resend**, and fail-closed **Cloudflare Turnstile** verification:

- Same-origin action handler validates inputs, enforces honeypot and minimum-fill-time anti-spam checks, verifies Turnstile server-side, and sends notification email via Resend.
- Turnstile widget script is scoped to `ContactSection.astro` so pages without the form stay lean.

## Environment Variables & Worker Secrets

Copy `.env.example` for local development (never commit `.env*` files):

| Variable | Scope | Purpose |
| :--- | :--- | :--- |
| `SITE_URL` | Build-time | Canonical site URL (`https://jacobc.co.za` prod, `https://dev.jacobc.co.za` staging) |
| `PUBLIC_TURNSTILE_SITE_KEY` | Build-time (public) | Cloudflare Turnstile sitekey rendered in the contact form |
| `TURNSTILE_SECRET_KEY` | Worker secret | Server-side Turnstile `siteverify` secret (fail-closed in production) |
| `RESEND_API_KEY` | Worker secret | Resend API key for contact email delivery |
| `CONTACT_FROM_EMAIL` | Worker secret | Verified Resend sender address |
| `SENDER_NAME` | Worker secret / env | Display name for outgoing contact notifications |
| `PUBLIC_GA_MEASUREMENT_ID` | Build-time (optional) | GA4 measurement ID (defaults to `G-CHHCK1VEKJ` on production `jacobc.co.za`) |

## Deployment

Deployed on Cloudflare Workers via `cf` CLI and `cloudflare.config.ts`:

- **Staging (`dev`):** `https://dev.jacobc.co.za`
- **Production (`master`):** `https://jacobc.co.za`

Feature branches target `dev`; releases promote `dev` to `master`.
