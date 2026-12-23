import { describe, expect, it } from 'vitest';
import { accentStyle } from '../../src/lib/accent';

describe('accentStyle', () => {
  it('emits the two custom properties used by .accent', () => {
    expect(accentStyle({ accent: '#111111', accentText: '#222222' })).toBe(
      '--t:#111111;--t-text:#222222',
    );
  });
});
