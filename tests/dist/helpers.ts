import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const DIST = resolve(__dirname, '../../dist');

export function htmlFiles(dir = DIST): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return htmlFiles(p);
    return p.endsWith('.html') ? [p] : [];
  });
}

export const read = (file: string) => readFileSync(file, 'utf8');

/** Attribute values (href/src) found in the markup. */
export function urlsIn(html: string): string[] {
  return [...html.matchAll(/\b(?:href|src)="([^"]*)"/g)].map((m) => m[1]);
}

/** Visible text: scripts, styles and tags removed. */
export function visibleText(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ');
}

/** Does a root-relative URL resolve to a file in dist? */
export function resolvesInDist(url: string): boolean {
  const path = url.split('#')[0].split('?')[0];
  if (path === '') return true;
  const target = join(DIST, path);
  return (
    (existsSync(target) && statSync(target).isFile()) ||
    existsSync(join(target, 'index.html')) ||
    existsSync(`${target}.html`)
  );
}

export const distBuilt = existsSync(join(DIST, 'index.html'));
