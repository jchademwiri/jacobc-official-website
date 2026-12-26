import { describe, expect, it } from 'bun:test';
import { existsSync } from 'node:fs';
import pkg from '../package.json';
import { siteConfig } from '../src/data/siteData';
import {
  SITE_NAME,
  PERSON_JOB_TITLE,
  CONTACT_EMAIL,
  LOCALITY,
  REGION,
  COUNTRY,
  LINKEDIN_URL,
  WEBSITE_URL,
  SOCIAL_PROFILES,
} from '../src/lib/site';
import { APP_VERSION, formatAppVersion } from '../src/lib/version';
import { GET as getRobots } from '../src/pages/robots.txt';

describe('site metadata and configuration', () => {
  it('has canonical v2.0 executive profile constants', () => {
    expect(SITE_NAME).toBe('Jacob Chademwiri');
    expect(PERSON_JOB_TITLE).toBe('Procurement, Tender & Contract Manager');
    expect(CONTACT_EMAIL).toBe('hello@jacobc.co.za');
    expect(LOCALITY).toBe('Centurion');
    expect(REGION).toBe('Gauteng');
    expect(COUNTRY).toBe('ZA');
  });

  it('contains valid executive social profile URLs without side-hustle leakage', () => {
    expect(LINKEDIN_URL).toBe('https://www.linkedin.com/in/jchademwiri');
    expect(WEBSITE_URL).toBe('https://www.jacobc.co.za');
    expect(SOCIAL_PROFILES).toContain(LINKEDIN_URL);
    expect(SOCIAL_PROFILES).toContain(WEBSITE_URL);
  });

  it('keeps SEO meta description concise and ships Apple/PWA PNG icons', () => {
    expect(siteConfig.seo.metaDescription.length).toBeLessThanOrEqual(160);
    expect(existsSync('public/apple-touch-icon.png')).toBe(true);
    expect(existsSync('public/icon-192.png')).toBe(true);
    expect(existsSync('public/icon-512.png')).toBe(true);
  });

  it('formats site version cleanly across production, staging, and preview environments', () => {
    expect(APP_VERSION).toBe(`v${pkg.version}`);
    expect(APP_VERSION).toMatch(/^v\d+\.\d+\.\d+$/);
    expect(formatAppVersion('2.1.3', 'master')).toBe('v2.1.3');
    expect(formatAppVersion('2.1.3', 'main')).toBe('v2.1.3');
    expect(formatAppVersion('2.1.3', undefined)).toBe('v2.1.3');
    expect(formatAppVersion('2.1.3', 'dev')).toBe('v2.1.3 (dev)');
    expect(formatAppVersion('2.1.3', 'feat/test')).toBe('v2.1.3 (preview)');
  });

  it('serves production sitemap in robots.txt and disallows staging/preview hosts', async () => {
    const prodRes = await getRobots({ site: new URL('https://jacobc.co.za') } as any);
    const prodBody = await prodRes.text();
    expect(prodBody).toContain('Allow: /');
    expect(prodBody).toContain('Sitemap: https://jacobc.co.za/sitemap-index.xml');

    for (const stagingUrl of [
      'https://dev.jacobc.co.za',
      'https://dev-www.jacobc.co.za',
      'https://jacobc-official-website-dev.example.workers.dev',
    ]) {
      const stagingRes = await getRobots({ site: new URL(stagingUrl) } as any);
      const stagingBody = await stagingRes.text();
      expect(stagingBody).toBe('User-agent: *\nDisallow: /\n');
    }
  });
});
