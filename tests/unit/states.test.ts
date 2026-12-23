import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (name: string) => readFileSync(resolve(__dirname, '../../src/styles', name), 'utf8');
const tokens = read('tokens.css');
const css = ['base.css', 'layout.css', 'pages.css', 'components.css'].map(read).join('\n');

/** Follow var() references down to the hex value. */
function hex(name: string): string {
  const value = tokens.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].trim() ?? '';
  const ref = value.match(/^var\((--[\w-]+)\)$/);
  return ref ? hex(ref[1]) : value;
}
function luminance(colour: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(colour.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(hex(a)), luminance(hex(b))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const token = (name: string) => tokens.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].trim() ?? '';
const rule = (selector: string) =>
  css.match(new RegExp(`(?:^|\\n)${selector.replace(/[.[\]()=":]/g, '\\$&')}\\s*\\{([^}]*)\\}`))?.[1] ?? '';

describe('contrast (WCAG AA)', () => {
  const text = ['--mt-heading', '--mt-text', '--mt-muted', '--mt-link', '--mt-highlight'];
  it.each(text.flatMap((fg) => ['--mt-bg', '--mt-panel'].map((bg) => [fg, bg])))('%s on %s', (fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it.each([['--mt-accent'], ['--mt-orange-broadcast'], ['--mt-logo-gold']])('navy text on %s', (fill) => {
    expect(contrast('--mt-on-accent', fill)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('navy header', () => {
  it.each(['--mt-brand', '--mt-header-text', '--mt-header-strong'])('%s is readable on it', (fg) => {
    expect(contrast(fg, '--mt-header-bg')).toBeGreaterThanOrEqual(4.5);
  });

  it('is navy, with light nav links on the left beside the brand', () => {
    expect(luminance(hex('--mt-header-bg'))).toBeLessThanOrEqual(luminance('#08172B'));
    expect(rule('.site-header')).toContain('var(--mt-header-bg)');
    expect(rule('.nav-links a')).toContain('var(--mt-header-text)');
    expect(rule('.nav-links')).not.toContain('margin-left: auto');
  });
});

describe('page colours', () => {
  it('reads graphite on white, with white cards and footer outlined by a border', () => {
    expect([hex('--mt-bg'), hex('--mt-panel')]).toEqual(['#FFFFFF', '#FFFFFF']);
    expect(rule('.coming-soon')).toContain('border: 1px solid var(--mt-border)');
    expect([hex('--mt-heading'), hex('--mt-text')]).toEqual(['#182330', '#182330']);
    expect(rule('.hero h1 span')).toContain('var(--mt-heading)');
  });
});

describe('colour roles', () => {
  it('keeps blue for links, so plain secondary text does not look clickable', () => {
    expect(hex('--mt-muted')).not.toBe(hex('--mt-link'));
    expect(rule('a')).toContain('var(--mt-link)');
  });
});

describe('states', () => {
  it.each(['.site-footer a:hover', '.crumbs a:hover', '.btn:active', '.chip:hover'])('styles %s', (selector) => {
    expect(rule(selector)).not.toBe('');
  });

  it('tells the current page apart from a hovered nav link', () => {
    expect(rule('.nav-links a:hover')).not.toBe('');
    expect(rule('.nav-links a:hover')).not.toContain('--mt-accent');
    expect(rule('.nav-links a[aria-current="page"]')).toContain('--mt-accent');
  });

  it('highlights the coming-soon status in the logo gold', () => {
    expect(rule('.coming-soon .pill')).toContain('--mt-logo-gold');
  });
});

describe('small text', () => {
  it('uses one size for all meta text', () => {
    for (const selector of ['.eyebrow', '.pill', '.facts', '.crumbs', '.figure figcaption']) {
      expect(rule(selector), selector).toContain('var(--mt-size-meta)');
    }
  });
});

describe('large headings', () => {
  it('sizes the 404 heading like any page title', () => {
    expect(rule('.notfound h1')).toContain('var(--mt-size-page-title)');
  });

  it('lets the name fit on one line of a 360px phone', () => {
    expect(tokens).toMatch(/--mt-size-hero: clamp\(32px,/);
  });
});

describe('header position', () => {
  it('pins the logo and brand to the left corner at any window width', () => {
    expect(rule('.site-header .wrap')).toContain('max-width: none');
    expect(rule('.site-header .wrap')).toContain('padding-inline: 24px');
  });
});

describe('nav tab beside the brand', () => {
  it('has room to breathe and does not fade into grey', () => {
    expect(rule('.site-header .wrap')).toContain('gap: 10px 56px');
    expect(rule('.nav-links a')).toContain('color: var(--mt-header-text)');
  });
});

describe('brand font', () => {
  it('is set by two tokens, and whatever font they name is loaded', () => {
    expect(rule('.brand')).toContain('var(--mt-weight-brand) var(--mt-size-brand)/48px var(--font-brand)');
    const name = token('--font-brand') === 'var(--font-display)' ? token('--font-display') : token('--font-brand');
    const family = name.match(/^["']([^"']+)["']/)?.[1].replace(/ /g, '\\+');
    const url = readFileSync(resolve(__dirname, '../../src/layouts/Base.astro'), 'utf8');
    expect(url).toMatch(new RegExp(`family=${family}:wght@[\\d;]*${token('--mt-weight-brand')}`));
  });
});
