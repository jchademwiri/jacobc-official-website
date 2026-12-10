import pkg from '../../package.json';

export const APP_VERSION = `v${pkg.version}`;

/** Formats a semver string with an optional staging/preview suffix from the deployment branch. */
export function formatAppVersion(version: string, gitBranch?: string): string {
  const base = version.startsWith('v') ? version : `v${version}`;
  if (!gitBranch || gitBranch === 'master' || gitBranch === 'main') return base;
  if (gitBranch === 'dev') return `${base} (dev)`;
  return `${base} (preview)`;
}

export const APP_VERSION_LABEL = formatAppVersion(
  pkg.version,
  process.env.APP_BRANCH ||
    process.env.CF_PAGES_BRANCH ||
    process.env.WORKERS_CI_COMMIT_BRANCH ||
    process.env.WORKERS_CI_BRANCH
);
