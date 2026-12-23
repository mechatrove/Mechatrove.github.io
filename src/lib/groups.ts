import type { GroupWithSites, Registry, RegistrySite, RemoteSiteJson, Site } from './types';

/** A site built only from its registry entry (used when site.json cannot be fetched). */
export function placeholderSite(entry: RegistrySite, origin: string): Site {
  return {
    repo: entry.repo,
    group: entry.group,
    title: entry.title,
    description: entry.description,
    status: entry.status,
    url: `${origin}/${entry.repo}/`,
    courses: entry.courses ?? [],
    live: false,
  };
}

/** Overlay fetched site.json data on the registry placeholder. Status always comes from the registry. */
export function mergeSite(entry: RegistrySite, remote: RemoteSiteJson, origin: string): Site {
  const base = placeholderSite(entry, origin);
  return {
    ...base,
    title: remote.title ?? base.title,
    description: remote.description ?? base.description,
    url: remote.url ?? base.url,
    thumbnail: remote.thumbnail,
    updated: remote.updated,
    courses: remote.courses ?? base.courses,
    live: true,
  };
}

/**
 * Compose groups with their sites. `loadRemote` may throw: that site then falls back to its
 * registry placeholder. This function itself never throws because of a track site.
 */
export async function buildGroups(
  registry: Registry,
  loadRemote: (repo: string) => Promise<RemoteSiteJson>,
  origin: string,
  warn: (msg: string) => void = console.warn,
): Promise<GroupWithSites[]> {
  const sites = await Promise.all(
    registry.sites.map(async (entry): Promise<Site> => {
      try {
        return mergeSite(entry, await loadRemote(entry.repo), origin);
      } catch (err) {
        warn(`[sites] ${entry.repo}: site.json unavailable, using registry placeholder (${(err as Error).message})`);
        return placeholderSite(entry, origin);
      }
    }),
  );
  return registry.groups.map((g) => ({ ...g, sites: sites.filter((s) => s.group === g.id) }));
}

/** A site counts as live content once its site.json is fetched and it lists a course that is no longer just planned. */
export const isLiveSite = (site: Site): boolean => site.live && site.courses.some((c) => c.status !== 'planned');

/** Groups that have at least one live site. Others are shown as "coming soon". */
export function liveGroups(groups: GroupWithSites[]): GroupWithSites[] {
  return groups.filter((g) => g.sites.some(isLiveSite));
}

export const hasLiveContent = (group: GroupWithSites): boolean => group.sites.some(isLiveSite);
