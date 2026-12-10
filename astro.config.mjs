// @ts-check
import { defineConfig, envField } from 'astro/config';

import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const site = process.env.SITE_URL || 'https://jacobc.co.za';

// https://astro.build/config
export default defineConfig({
  site,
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
