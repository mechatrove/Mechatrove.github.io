import { describe, expect, it, vi } from 'vitest';
import { fetchSiteJson, parseSiteJson } from '../../src/lib/site-json';

const course = { title: 'Course 1', level: 'Beginner', status: 'planned', lessonCount: 7 };

describe('parseSiteJson', () => {
  it('keeps valid fields', () => {
    const out = parseSiteJson({ title: 'T', description: 'D', url: 'https://x/', thumbnail: 'https://x/t.svg', updated: '2026-01-01', courses: [course] });
    expect(out).toMatchObject({ title: 'T', url: 'https://x/', courses: [course] });
  });

  it('drops malformed courses and non-string fields', () => {
    const out = parseSiteJson({ title: 3, courses: [course, { title: 'bad' }, null] });
    expect(out.title).toBeUndefined();
    expect(out.courses).toEqual([course]);
  });

  it('rejects non-object documents', () => {
    expect(() => parseSiteJson([])).toThrow();
    expect(() => parseSiteJson('x')).toThrow();
    expect(() => parseSiteJson(null)).toThrow();
  });
});

describe('fetchSiteJson', () => {
  const ok = (body: unknown) => vi.fn(async () => new Response(JSON.stringify(body), { status: 200 }));

  it('requests <origin>/<repo>/site.json', async () => {
    const fetchImpl = ok({ title: 'T' });
    await fetchSiteJson('robotics', { fetchImpl, origin: 'http://localhost:8080' });
    expect(fetchImpl).toHaveBeenCalledWith('http://localhost:8080/robotics/site.json', expect.anything());
  });

  it('throws on non-2xx', async () => {
    const fetchImpl = vi.fn(async () => new Response('nope', { status: 404 }));
    await expect(fetchSiteJson('x', { fetchImpl, origin: 'http://o' })).rejects.toThrow('HTTP 404');
  });

  it('throws on invalid JSON', async () => {
    const fetchImpl = vi.fn(async () => new Response('<html>', { status: 200 }));
    await expect(fetchSiteJson('x', { fetchImpl, origin: 'http://o' })).rejects.toThrow();
  });

  it('propagates network errors', async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError('fetch failed');
    });
    await expect(fetchSiteJson('x', { fetchImpl, origin: 'http://o' })).rejects.toThrow('fetch failed');
  });
});
