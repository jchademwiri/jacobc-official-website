# Jacob Chademwiri — Official Executive Portfolio

Focused executive portfolio for **Jacob Chademwiri** — Procurement, Tender & Contract Manager based in Centurion, Gauteng, South Africa.

Built with [Astro](https://astro.build) and [Tailwind CSS v4](https://tailwindcss.com), tested with [Bun](https://bun.sh), and deployed on [Vercel](https://vercel.com).

## Project Structure

```text
/
├── public/                     # Static assets (favicons, manifest, og-image.png, llms.txt, CV DOCX)
├── scripts/                    # OG image generation template and helper
├── src/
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
│   │   ├── contact.ts          # Contact form validation and anti-spam checks
│   │   ├── send-contact-email.ts # Resend integration
│   │   ├── site.ts             # Canonical contact and domain constants
│   │   └── version.ts          # Environment-aware app version label
│   ├── pages/
│   │   ├── index.astro         # Executive portfolio overview
│   │   ├── track-record.astro  # Full filterable 16-contract municipal portfolio
│   │   ├── resume.astro        # Print-optimized Web CV
│   │   ├── 404.astro           # Custom not-found page
│   │   ├── robots.txt.ts       # Generated robots.txt referencing sitemap-index.xml
│   │   └── api/
│   │       └── contact.ts      # Server-rendered POST endpoint for inquiries
│   └── styles/
│       └── global.css          # Charcoal & Warm Bronze tokens (light/dark) + component styles
├── tests/                      # Bun unit & integrity tests (contact, resume/brand wall, site metadata)
├── astro.config.mjs            # Astro + Vercel adapter + sitemap + env schema
└── vercel.json                 # Security headers (CSP, HSTS), v1->v2 redirects, sitemap rewrite
```

## Commands

Run all commands from the repository root:

| Command | Action |
| :------ | :----- |
| `bun install` | Install dependencies |
| `bun dev` | Start local dev server at `localhost:4321` |
| `bun test` | Run unit & brand-wall integrity tests |
| `bun run lint` | Type-check Astro & TypeScript with `astro check` |
| `bun run build` | Build production output to `./dist/` and `.vercel/output/` |
| `bun preview` | Preview the production build locally |

## Contact Form & Email Delivery

The inquiry form on `/#contact` posts via `fetch` to [`/api/contact`](src/pages/api/contact.ts) (`prerender = false`).

- **Anti-spam & validation:** Off-screen honeypot (`website_url`), minimum fill-time guard (`started`), input validation (`src/lib/contact.ts`), and per-IP rate limiting.
- **Email delivery:** Powered by [Resend](https://resend.com) using the React Email template at `src/emails/ContactNotification.tsx` (rendering both HTML and plain text server-side).
- **Sending domain:** Verified subdomain `info.jacobc.co.za` (`hello@info.jacobc.co.za` by default, overridable via `CONTACT_FROM_EMAIL`). Inquiries are delivered to `hello@jacobc.co.za` with `reply-to` set to the sender.
- **Environment variables:** `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, and `SENDER_NAME` are declared under `env.schema` in `astro.config.mjs` with `access: 'secret'` (see `.env.example`).

## Deployment

Deployed on Vercel via `@astrojs/vercel`:
- **Staging (`dev`):** `https://dev.jacobc.co.za`
- **Production (`master`):** `https://www.jacobc.co.za` (`jacobc.co.za` redirects to `www`)

Feature branches target `dev` via pull request; releases promote `dev` to `master`.
