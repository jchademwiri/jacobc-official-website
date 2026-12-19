// @ts-check
import { defineConfig, envField } from 'astro/config';

import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const configuredSite = process.env.SITE_URL;
const deploymentBranch =
  process.env.APP_BRANCH ||
  process.env.CF_PAGES_BRANCH ||
  process.env.WORKERS_CI_COMMIT_BRANCH ||
  process.env.WORKERS_CI_BRANCH;

if (!configuredSite && process.env.GITHUB_ACTIONS) {
  throw new Error('SITE_URL is required for GitHub Actions builds.');
}

const resolvedSite =
  configuredSite ||
  (deploymentBranch === 'dev'
    ? 'https://dev.jacobc.co.za'
    : 'https://jacobc.co.za');

// https://astro.build/config
export default defineConfig({
  site: "https://www.jacobc.co.za",
  site: resolvedSite,
  trailingSlash: 'never',
  prefetch: true,
  env: {
    schema: {
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_FROM_EMAIL: envField.string({ context: 'server', access: 'secret', optional: true }),
      SENDER_NAME: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  integrations: [
    sitemap({
      filter: (page) =>
        !page.includes('/404') && !page.includes('/resume-v1') && !page.includes('placeholder'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()]
  }
});
