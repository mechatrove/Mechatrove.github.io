import raw from '../data/registry.json';
import type { Course, Registry } from './types';

const HEX = /^#[0-9A-Fa-f]{6}$/;

export class RegistryError extends Error {
  constructor(public problems: string[]) {
    super(`Invalid registry.json:\n- ${problems.join('\n- ')}`);
  }
}

const isString = (v: unknown): v is string => typeof v === 'string' && v.length > 0;
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

export function isCourse(c: unknown): c is Course {
  return (
    isObject(c) &&
    isString(c.title) &&
    isString(c.level) &&
    isString(c.status) &&
    typeof c.lessonCount === 'number' &&
    Number.isInteger(c.lessonCount) &&
    c.lessonCount >= 0
  );
}

/** Validate registry data. Throws RegistryError listing every problem found. */
export function parseRegistry(data: unknown): Registry {
  const problems: string[] = [];
  if (!isObject(data) || !Array.isArray(data.groups) || !Array.isArray(data.sites)) {
    throw new RegistryError(['expected an object with "groups" and "sites" arrays']);
  }

  const groupIds = new Set<string>();
  data.groups.forEach((g: unknown, i: number) => {
    if (!isObject(g)) return problems.push(`groups[${i}] is not an object`);
    for (const key of ['id', 'title', 'blurb']) {
      if (!isString(g[key])) problems.push(`groups[${i}].${key} must be a non-empty string`);
    }
    for (const key of ['accent', 'accentText']) {
      if (!isString(g[key]) || !HEX.test(g[key] as string)) problems.push(`groups[${i}].${key} must be a #RRGGBB colour`);
    }
    if (isString(g.id)) {
      if (groupIds.has(g.id)) problems.push(`duplicate group id "${g.id}"`);
      groupIds.add(g.id);
    }
  });

  const repos = new Set<string>();
  data.sites.forEach((s: unknown, i: number) => {
    if (!isObject(s)) return problems.push(`sites[${i}] is not an object`);
    for (const key of ['repo', 'group', 'title', 'description', 'status']) {
      if (!isString(s[key])) problems.push(`sites[${i}].${key} must be a non-empty string`);
    }
    if (isString(s.group) && !groupIds.has(s.group)) problems.push(`sites[${i}] names unknown group "${s.group}"`);
    if (isString(s.repo)) {
      if (repos.has(s.repo)) problems.push(`duplicate site repo "${s.repo}"`);
      repos.add(s.repo);
    }
    if (s.courses !== undefined && !(Array.isArray(s.courses) && s.courses.every(isCourse))) {
      problems.push(`sites[${i}].courses must be an array of {title, level, status, lessonCount}`);
    }
  });

  if (problems.length) throw new RegistryError(problems);
  return data as unknown as Registry;
}

export const registry: Registry = parseRegistry(raw);
