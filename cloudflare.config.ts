import { bindings, defineConfig } from 'cf/config';

export default defineConfig(({ mode }) => {
  const isStaging = mode === 'staging';

  return {
    worker: {
      name: isStaging ? 'jacobc-official-website-dev' : 'jacobc-official-website',
      compatibilityDate: '2026-12-18',
      compatibilityFlags: ['nodejs_compat'],
      assets: {
        htmlHandling: 'drop-trailing-slash',
        notFoundHandling: '404-page',
      },
      domains: isStaging
        ? ['dev.jacobc.co.za']
        : ['jacobc.co.za', 'www.jacobc.co.za'],
      env: {
        RESEND_API_KEY: bindings.secret(),
        TURNSTILE_SECRET_KEY: bindings.secret(),
      },
    },
  };
});
