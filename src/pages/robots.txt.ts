import type { APIRoute } from 'astro';

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const baseUrl = site ?? new URL('https://jacobc.co.za');
  const host = baseUrl.hostname.toLowerCase();
  const isStaging =
    host.startsWith('dev.') ||
    host.startsWith('dev-') ||
    host.endsWith('.workers.dev') ||
    host.endsWith('.pages.dev');

  if (isStaging) {
    return new Response('User-agent: *\nDisallow: /\n', {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  const sitemapUrl = new URL('sitemap-index.xml', baseUrl).href;

  return new Response(
    `User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
};
