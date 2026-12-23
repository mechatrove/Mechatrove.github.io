import { describe, expect, it, vi } from 'vitest';
import { buildGroups, hasLiveContent, liveGroups, mergeSite, placeholderSite } from '../../src/lib/groups';
import type { Registry } from '../../src/lib/types';

const ORIGIN = 'https://mechatrove.github.io';
const course = { title: 'C', level: 'Beginner', status: 'planned', lessonCount: 2 };
const reg: Registry = {
  groups: [
    { id: 'a', title: 'A', blurb: '', accent: '#000000', accentText: '#000000' },
    { id: 'b', title: 'B', blurb: '', accent: '#000000', accentText: '#000000' },
  ],
  sites: [
    { repo: 'one', group: 'a', title: 'One', description: 'd1', status: 'planned', courses: [course] },
    { repo: 'two', group: 'a', title: 'Two', description: 'd2', status: 'planned' },
    { repo: 'three', group: 'b', title: 'Three', description: 'd3', status: 'planned' },
  ],
};

describe('placeholderSite', () => {
  it('derives the url from origin and repo', () => {
    const s = placeholderSite(reg.sites[0], ORIGIN);
    expect(s).toMatchObject({ url: `${ORIGIN}/one/`, live: false, courses: [course] });
  });

  it('defaults to no courses', () => {
    expect(placeholderSite(reg.sites[1], ORIGIN).courses).toEqual([]);
  });
});

describe('mergeSite', () => {
  it('prefers remote fields and marks the site live', () => {
    const s = mergeSite(reg.sites[0], { title: 'Remote', url: 'https://r/', courses: [] }, ORIGIN);
    expect(s).toMatchObject({ title: 'Remote', url: 'https://r/', courses: [], live: true, description: 'd1' });
  });

  it('keeps placeholder values for missing remote fields', () => {
    const s = mergeSite(reg.sites[0], {}, ORIGIN);
    expect(s).toMatchObject({ title: 'One', url: `${ORIGIN}/one/`, courses: [course] });
  });
});

describe('buildGroups', () => {
  it('groups sites in registry order', async () => {
    const groups = await buildGroups(reg, async () => ({}), ORIGIN, () => {});
    expect(groups.map((g) => [g.id, g.sites.map((s) => s.repo)])).toEqual([
      ['a', ['one', 'two']],
      ['b', ['three']],
    ]);
  });

  it('falls back to the placeholder and warns when a fetch fails, without throwing', async () => {
    const warn = vi.fn();
    const load = async (repo: string) => {
      if (repo === 'two') throw new Error('HTTP 404');
      return { title: `Live ${repo}` };
    };
    const groups = await buildGroups(reg, load, ORIGIN, warn);
    const [one, two] = groups[0].sites;
    expect(one).toMatchObject({ title: 'Live one', live: true });
    expect(two).toMatchObject({ title: 'Two', live: false });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain('two');
  });

  it('survives every fetch failing', async () => {
    const groups = await buildGroups(reg, async () => { throw new Error('offline'); }, ORIGIN, () => {});
    expect(groups.flatMap((g) => g.sites).every((s) => !s.live)).toBe(true);
  });
});

describe('live content', () => {
  it('does not count a fetched site whose courses are all still planned', async () => {
    const load = async () => ({ title: 'Fetched', courses: [course] });
    const groups = await buildGroups(reg, load, ORIGIN, () => {});
    expect(groups.flatMap((g) => g.sites).every((s) => s.live)).toBe(true);
    expect(liveGroups(groups)).toEqual([]);
    const published = async () => ({ title: 'Fetched', courses: [{ ...course, status: 'published' }] });
    expect(liveGroups(await buildGroups(reg, published, ORIGIN, () => {}))).not.toEqual([]);
  });

  it('treats a group as live only once one of its sites has fetched site.json', async () => {
    const load = async (repo: string) => {
      if (repo === 'three') return { title: 'Three live', courses: [{ ...course, status: 'published' }] };
      throw new Error('HTTP 404');
    };
    const groups = await buildGroups(reg, load, ORIGIN, () => {});
    expect(liveGroups(groups).map((g) => g.id)).toEqual(['b']);
    expect(hasLiveContent(groups[0])).toBe(false);
    expect(hasLiveContent(groups[1])).toBe(true);
  });

  it('is empty when nothing is deployed yet', async () => {
    const groups = await buildGroups(reg, async () => { throw new Error('offline'); }, ORIGIN, () => {});
    expect(liveGroups(groups)).toEqual([]);
  });
});
