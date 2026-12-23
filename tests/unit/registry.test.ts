import { describe, expect, it } from 'vitest';
import { RegistryError, parseRegistry, registry } from '../../src/lib/registry';

const group = { id: 'g', title: 'G', blurb: 'b', accent: '#F27E15', accentText: '#F27E15' };
const site = { repo: 'r', group: 'g', title: 'R', description: 'd', status: 'planned' };

describe('shipped registry.json', () => {
  it('is valid and lists only the robotics track for now', () => {
    expect(registry.groups.map((g) => g.id)).toEqual(['robotics']);
    expect(registry.sites.map((s) => s.repo)).toEqual(['robotics']);
  });

  it('keeps every site in a known group', () => {
    const ids = new Set(registry.groups.map((g) => g.id));
    for (const s of registry.sites) expect(ids.has(s.group)).toBe(true);
  });

  it('lets a future repo join an existing group with one entry', () => {
    const extended = parseRegistry({
      groups: registry.groups,
      sites: [...registry.sites, { repo: 'controls', group: 'robotics', title: 'Controls', description: 'x', status: 'planned' }],
    });
    expect(extended.sites.filter((s) => s.group === 'robotics')).toHaveLength(2);
  });
});

describe('before the course plan is settled', () => {
  it('lists one generic placeholder course', () => {
    expect(registry.sites[0].courses).toEqual([{ title: 'Course 1', level: 'Beginner', status: 'planned', lessonCount: 0 }]);
  });

  it('names no specific topic in the registry', () => {
    expect(JSON.stringify(registry)).not.toMatch(/ROS|mobile|manipulator|kinematic|control/i);
  });
});

describe('parseRegistry', () => {
  it('accepts a minimal valid registry', () => {
    expect(parseRegistry({ groups: [group], sites: [site] }).sites).toHaveLength(1);
  });

  it('rejects non-objects', () => {
    expect(() => parseRegistry(null)).toThrow(RegistryError);
    expect(() => parseRegistry({ groups: [] })).toThrow(RegistryError);
  });

  it('reports a site naming an unknown group', () => {
    expect(() => parseRegistry({ groups: [group], sites: [{ ...site, group: 'nope' }] })).toThrow(/unknown group "nope"/);
  });

  it('reports duplicate ids and repos', () => {
    expect(() => parseRegistry({ groups: [group, group], sites: [] })).toThrow(/duplicate group id/);
    expect(() => parseRegistry({ groups: [group], sites: [site, site] })).toThrow(/duplicate site repo/);
  });

  it('reports bad colours', () => {
    expect(() => parseRegistry({ groups: [{ ...group, accent: 'orange' }], sites: [] })).toThrow(/accent must be a #RRGGBB/);
  });

  it('reports malformed placeholder courses', () => {
    expect(() => parseRegistry({ groups: [group], sites: [{ ...site, courses: [{ title: 'x' }] }] })).toThrow(/courses must be/);
  });

  it('lists all problems at once', () => {
    try {
      parseRegistry({ groups: [{ ...group, accent: 'x' }], sites: [{ ...site, group: 'zz' }] });
      expect.unreachable();
    } catch (e) {
      expect((e as RegistryError).problems).toHaveLength(2);
    }
  });
});
