export interface Course {
  title: string;
  level: string;
  status: string;
  lessonCount: number;
}

export interface Group {
  id: string;
  title: string;
  blurb: string;
  /** Fill / border colour. */
  accent: string;
  /** Accent used for text (meets 4.5:1 on the light panels). */
  accentText: string;
}

export interface RegistrySite {
  repo: string;
  group: string;
  title: string;
  description: string;
  status: string;
  /** Placeholder courses, shown until the site publishes its own site.json. */
  courses?: Course[];
}

export interface Registry {
  groups: Group[];
  sites: RegistrySite[];
}

/** The fields of a track repo's site.json that the hub reads. All optional: bad data is ignored. */
export interface RemoteSiteJson {
  title?: string;
  description?: string;
  url?: string;
  thumbnail?: string;
  updated?: string;
  courses?: Course[];
}

export interface Site {
  repo: string;
  group: string;
  title: string;
  description: string;
  status: string;
  url: string;
  thumbnail?: string;
  updated?: string;
  courses: Course[];
  /** true when site.json was fetched; false when the registry placeholder is used. */
  live: boolean;
}

export interface GroupWithSites extends Group {
  sites: Site[];
}
