/** "1867", "1867-11" or "1867-11-07". Never invent a missing month or day. */
export type PartialDate = string;

export type Portrait = {
  src: string;
  width: number;
  height: number;
  artist: string;
  license: string;
  licenseUrl: string | null;
  page: string;
};

export type Position = {
  office: string;
  jurisdiction: string;
  party?: string;
  start: PartialDate;
  end?: PartialDate; // open-ended means current
};

export type Work = { title: string; year: number; role: string; medium: string };
export type Source = { publisher: string; title: string; url: string; accessed: PartialDate };

export type Person = {
  id: string;
  slug: string;
  name: string;
  localName?: { text: string; lang: string };
  aliases: string[];
  born: PartialDate;
  died?: PartialDate;
  birthplace: string;
  role: string;
  professions: string[];
  countries: string[];
  summary: string;
  biography: { heading: string; text: string[] }[];
  timeline: { date: PartialDate; title: string }[];
  positions: Position[];
  works: Work[];
  honours: { title: string; year: number }[];
  sources: Source[];
  portrait: Portrait | null;
  /** CSS object-position, so editors can keep faces in frame. */
  focal: string;
  updated: PartialDate;
  /** Set when the profile came from an approved public application. */
  applied?: boolean;
};

/** The only fields a list or card may expose. */
export type PersonCard = Pick<
  Person,
  "id" | "slug" | "name" | "role" | "summary" | "professions" | "countries" | "born" | "died" | "focal"
> & { thumbnail: string | null };

export type Term = { slug: string; name: string; plural?: string; intro: string };
export type Collection = { slug: string; title: string; intro: string; people: string[] };
export type Story = {
  slug: string;
  title: string;
  dek: string;
  author: string;
  published: PartialDate;
  cover: string; // slug of the person whose portrait is used
  people: string[];
  body: { heading?: string; text: string[] }[];
};
