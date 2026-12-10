# Jacob Chademwiri — Official Executive Portfolio

Focused executive portfolio for **Jacob Chademwiri** — Procurement, Tender & Contract Manager based in Centurion, Gauteng, South Africa.

Built with [Astro](https://astro.build) and [Tailwind CSS v4](https://tailwindcss.com), tested with [Bun](https://bun.sh), and deployed on Cloudflare.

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
│   │       └── contact.ts.disabled # Preserved server endpoint, not deployed
│   └── styles/
│       └── global.css          # Charcoal & Warm Bronze tokens (light/dark) + component styles
├── tests/                      # Bun unit & integrity tests (contact, resume/brand wall, site metadata)
├── astro.config.mjs            # Astro static build + sitemap
└── public/
    ├── _headers                # Cloudflare static response headers
    └── _redirects              # Legacy URL redirects
```

## Commands

Run all commands from the repository root:

| Command | Action |
| :------ | :----- |
| `bun install` | Install dependencies |
| `bun dev` | Start local dev server at `localhost:4321` |
| `bun test` | Run unit & brand-wall integrity tests |
| `bun run lint` | Type-check Astro & TypeScript with `astro check` |
| `bun run build` | Build production static output to `./dist/` |
| `bun preview` | Preview the production build locally |

## Contact Form & Email Delivery

The current form is intentionally disabled and displays direct email and phone options.

- The former server endpoint is preserved at [`contact.ts.disabled`](src/pages/api/contact.ts.disabled).
- Validation and Resend implementation remain in `src/lib/contact.ts`, `src/lib/send-contact-email.ts`, and `src/emails/`.
- No contact submission can run until the centralized PMG form API is connected.

## Deployment

Deployed as static output on Cloudflare:
- **Staging (`dev`):** `https://dev.jacobc.co.za`
- **Production (`master`):** `https://jacobc.co.za`

Feature branches target `dev` via pull request; releases promote `dev` to `master`.
