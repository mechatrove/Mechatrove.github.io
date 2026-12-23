import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DIST, distBuilt, htmlFiles, read, resolvesInDist, urlsIn, visibleText } from './helpers';

describe.skipIf(!distBuilt)('built hub (run `npm run build` first)', () => {
  const files = distBuilt ? htmlFiles() : [];

  it('builds the home page, the robotics page and a 404', () => {
    const rel = files.map((f) => f.slice(DIST.length + 1)).sort();
    expect(rel).toEqual(['404.html', 'index.html', 'robotics/index.html']);
  });

  it('gives every page a title ending in "Mechatrove Labs"', () => {
    for (const f of files) {
      const title = read(f).match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
      expect(title, f).toMatch(/Mechatrove Labs$/);
    }
  });

  it('resolves every internal link and asset to a file in dist', () => {
    for (const f of files) {
      for (const url of urlsIn(read(f))) {
        if (/^(https?:|mailto:|#|\/\/)/.test(url)) continue;
        expect(url.startsWith('/'), `${f}: ${url} should be root-relative`).toBe(true);
        expect(resolvesInDist(url), `${f}: ${url} does not resolve`).toBe(true);
      }
    }
  });

  it('never shows "Mechatrove" without "Labs" in visible text', () => {
    for (const f of files) {
      const text = visibleText(read(f))
        .replace(/Mechatrove Labs/g, '')
        .replace(/mechatrove-labs/g, '')
        .replace(/mechatrove\.github\.io\S*/gi, '');
      expect(text, f).not.toMatch(/mechatrove/i);
    }
  });

  it('shows the hero heading on the home page', () => {
    expect(read(`${DIST}/index.html`)).toMatch(/<h1[^>]*>\s*<span>Mechatrove Labs<\/span>\s*<\/h1>/);
  });

  it('has no list of track names above the hero heading', () => {
    expect(read(`${DIST}/index.html`)).not.toContain('class="eyebrow"');
  });

  it('promises no specific topic on any page', () => {
    for (const f of files) expect(visibleText(read(f)), f).not.toMatch(/ROS ?2|mobile robot|manipulator|kinematic|\bcontrol\b|arm\b/i);
  });

  it('does not advertise the hosting on the home page', () => {
    expect(read(`${DIST}/index.html`)).not.toContain('GitHub Pages');
  });

  it('shows one coming-soon card instead of placeholder track cards while nothing is deployed', () => {
    const home = read(`${DIST}/index.html`);
    expect(home.match(/data-coming-soon/g)).toHaveLength(1);
    expect(home).toContain('Coming soon');
    expect(home).not.toContain('class="tcard');
    expect(home).not.toContain('class="clist');
  });

  it('links the coming-soon chips to each track page on the hub', () => {
    const home = read(`${DIST}/index.html`);
    for (const id of ['robotics']) {
      expect(home).toMatch(new RegExp(`class="chip accent"[^>]*href="/${id}/"`));
    }
  });

  it('shows a single coming-soon card on each track page and no course articles', () => {
    for (const id of ['robotics']) {
      const page = read(`${DIST}/${id}/index.html`);
      expect(page.match(/data-coming-soon/g), id).toHaveLength(1);
      expect(page, id).not.toContain('class="course"');
    }
  });

  it('is light only: light colour scheme, none of the old dark neutrals', () => {
    const css = files.map(read).join('\n') + readdirSync(`${DIST}/_astro`).filter((f) => f.endsWith('.css')).map((f) => read(`${DIST}/_astro/${f}`)).join('\n');
    expect(css).toMatch(/color-scheme:\s*light/);
    expect(css).not.toMatch(/color-scheme:\s*dark/);
    expect(css.toLowerCase()).not.toContain('#171a1e');
  });

  it('has a single theme and no theme toggle', () => {
    for (const f of files) {
      const html = read(f);
      expect(html, f).not.toContain('theme-toggle');
      expect(html, f).not.toContain('mt-theme');
      expect(html, f).not.toContain('data-theme="light"');
    }
  });

  it('puts the footer text on every page', () => {
    for (const f of files) expect(read(f), f).toContain('© Mechatrove Labs');
  });

  it('puts an orange brand name on a navy header', () => {
    const css = files.map(read).join('') + readdirSync(`${DIST}/_astro`).filter((f) => f.endsWith('.css')).map((f) => read(`${DIST}/_astro/${f}`)).join('');
    expect(css).toMatch(/--mt-brand:\s*var\(--mt-orange-deep\)/);
    expect(css).toMatch(/--mt-header-bg:\s*var\(--mt-(blue|black)-[a-z]+\)/);
  });

  it('uses the Code Core logo in the header and as the favicon', () => {
    for (const f of files) {
      expect(read(f), f).toMatch(/<img[^>]*class="brand-logo"[^>]*src="\/logo\.svg"|<img[^>]*src="\/logo\.svg"[^>]*class="brand-logo"/);
    }
    for (const asset of ['logo.svg', 'favicon.svg']) {
      expect(read(`${DIST}/${asset}`), asset).toContain('Mechatrove Code Core emblem');
    }
  });

  it('does not link to the code repo while it is private', () => {
    for (const f of files) expect(read(f), f).not.toContain('github.com/Mechatrove');
  });
});
