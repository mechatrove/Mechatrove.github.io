/** Join a path onto a base ('/' or '/sub'), always giving a root-relative URL. */
export function joinBase(base: string, path = ''): string {
  const b = base.replace(/\/+$/, '');
  return `${b}/${path.replace(/^\/+/, '')}`;
}

/** Root-relative URL that respects Astro's configured base. */
export function withBase(path = ''): string {
  return joinBase(import.meta.env.BASE_URL, path);
}
