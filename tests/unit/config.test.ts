import { describe, expect, it } from 'vitest';
import { DEFAULT_SITES_ORIGIN, sitesOrigin } from '../../src/config';

describe('sitesOrigin', () => {
  it('defaults to the production origin', () => {
    expect(sitesOrigin({})).toBe(DEFAULT_SITES_ORIGIN);
  });
  it('can be overridden and trailing slashes are trimmed', () => {
    expect(sitesOrigin({ MT_SITES_ORIGIN: 'http://localhost:8080/' })).toBe('http://localhost:8080');
  });
});
