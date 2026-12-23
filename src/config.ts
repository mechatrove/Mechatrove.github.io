/** Build-time settings. Kept separate so tests and scripts can override them. */

export const DEFAULT_SITES_ORIGIN = 'https://mechatrove.github.io';
export const FETCH_TIMEOUT_MS = 8000;
export const CODE_REPO_URL = 'https://github.com/Mechatrove/mechatrove-labs';

/**
 * Origin the track sites are fetched from. Override with MT_SITES_ORIGIN to build the hub
 * against locally served track sites (see docs/local-development.md).
 */
export function sitesOrigin(env: Record<string, string | undefined> = process.env): string {
  return (env.MT_SITES_ORIGIN || DEFAULT_SITES_ORIGIN).replace(/\/+$/, '');
}

/** Off while the code repo is private: links to it would be 404s for visitors. */
export const SHOW_CODE_LINKS: boolean = false;
