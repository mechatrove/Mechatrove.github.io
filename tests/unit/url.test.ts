import { describe, expect, it } from 'vitest';
import { joinBase } from '../../src/lib/url';

describe('joinBase', () => {
  it('handles the root base', () => {
    expect(joinBase('/', '')).toBe('/');
    expect(joinBase('/', 'robotics/')).toBe('/robotics/');
    expect(joinBase('/', '/favicon.svg')).toBe('/favicon.svg');
  });

  it('handles a sub-path base with or without trailing slash', () => {
    expect(joinBase('/hub', 'robotics/')).toBe('/hub/robotics/');
    expect(joinBase('/hub/', 'robotics/')).toBe('/hub/robotics/');
    expect(joinBase('/hub', '')).toBe('/hub/');
  });
});
