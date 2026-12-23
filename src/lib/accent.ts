import type { Group } from './types';

/** Inline CSS custom properties consumed by the `.accent` class in base.css. */
export function accentStyle(g: Pick<Group, 'accent' | 'accentText'>): string {
  return `--t:${g.accent};--t-text:${g.accentText}`;
}
