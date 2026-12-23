import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { registry } from '../../src/lib/registry';

const read = (p: string) => readFileSync(resolve(__dirname, '../..', p), 'utf8');
const tokens = read('src/styles/tokens.css');
const token = (name: string) => tokens.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].trim() ?? '';
/** Largest pixel size of a token: a plain "24px", or the upper bound of a clamp(). */
const maxPx = (name: string) => Number([...token(name).matchAll(/([\d.]+)px/g)].at(-1)?.[1]);

describe('type scale', () => {
  it('keeps page titles in proportion to the brand name', () => {
    const brand = maxPx('--mt-size-brand');
    expect(maxPx('--mt-size-page-title') / brand).toBeLessThanOrEqual(1.5);
    expect(maxPx('--mt-size-page-title')).toBeGreaterThan(brand);
    expect(brand / maxPx('--mt-size-nav')).toBeLessThanOrEqual(1.5);
  });
});

describe('colour', () => {
  const logo = read('public/logo.svg');

  it('takes the accent from the logo orange', () => {
    const orange = token('--mt-logo-orange');
    expect(logo).toContain(orange);
    expect(token('--mt-accent')).toBe('var(--mt-logo-orange)');
    expect(registry.groups.find((g) => g.id === 'robotics')?.accent).toBe(orange);
  });

  it('gives the logo no background, so it sits on any header colour', () => {
    expect(logo).not.toContain('<rect');
    expect(read('public/favicon.svg')).not.toContain('<rect');
  });
});

describe('logo files', () => {
  it('are trimmed to the minimum clear space so the emblem reads at small sizes', () => {
    for (const file of ['public/logo.svg', 'public/favicon.svg']) {
      expect(read(file), file).toContain('viewBox="221 229 582 582"');
    }
  });
});
