import { sitesOrigin } from '../config';
import { buildGroups } from './groups';
import { registry } from './registry';
import { fetchSiteJson } from './site-json';
import type { GroupWithSites } from './types';

let cache: Promise<GroupWithSites[]> | undefined;

/** Groups in registry order, each with its sites. Fetches once per build; never throws. */
export function getGroups(): Promise<GroupWithSites[]> {
  const origin = sitesOrigin();
  cache ??= buildGroups(registry, (repo) => fetchSiteJson(repo, { origin }), origin);
  return cache;
}
