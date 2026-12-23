import { FETCH_TIMEOUT_MS, sitesOrigin } from '../config';
import { isCourse } from './registry';
import type { RemoteSiteJson } from './types';

const str = (v: unknown): string | undefined => (typeof v === 'string' && v.length > 0 ? v : undefined);

/** Pick the usable fields out of a site.json document; anything malformed is dropped. */
export function parseSiteJson(data: unknown): RemoteSiteJson {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    throw new Error('site.json is not an object');
  }
  const d = data as Record<string, unknown>;
  return {
    title: str(d.title),
    description: str(d.description),
    url: str(d.url),
    thumbnail: str(d.thumbnail),
    updated: str(d.updated),
    courses: Array.isArray(d.courses) ? d.courses.filter(isCourse) : undefined,
  };
}

export interface FetchOptions {
  fetchImpl?: typeof fetch;
  origin?: string;
  timeoutMs?: number;
}

/** Fetch <origin>/<repo>/site.json. Throws on network errors, non-2xx and bad JSON. */
export async function fetchSiteJson(repo: string, opts: FetchOptions = {}): Promise<RemoteSiteJson> {
  const { fetchImpl = fetch, origin = sitesOrigin(), timeoutMs = FETCH_TIMEOUT_MS } = opts;
  const res = await fetchImpl(`${origin}/${repo}/site.json`, { signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return parseSiteJson(await res.json());
}
