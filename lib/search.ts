import type { Person } from "./types.ts";
import { yearOf } from "./dates.ts";

export const PAGE_SIZE = 24;
export const SORTS = ["relevance", "name", "updated"] as const;
export type Sort = (typeof SORTS)[number];

export type Query = {
  q: string;
  profession: string[];
  country: string[];
  decade: string[];
  status: string[];
  sort: Sort;
  page: number;
};

export const FILTER_KEYS = ["profession", "country", "decade", "status"] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];

type RawParams = Record<string, string | string[] | undefined>;

const list = (v: string | string[] | undefined) =>
  [...new Set((Array.isArray(v) ? v : [v ?? ""]).flatMap((s) => s.split(",")).map((s) => s.trim()).filter(Boolean))];
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export function parseQuery(raw: RawParams): Query {
  const sort = one(raw.sort) as Sort;
  const page = Number(one(raw.page));
  return {
    q: one(raw.q).trim().slice(0, 100),
    profession: list(raw.profession),
    country: list(raw.country),
    decade: list(raw.decade),
    status: list(raw.status),
    sort: SORTS.includes(sort) ? sort : "relevance",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

export function toSearchParams(q: Partial<Query>): string {
  const p = new URLSearchParams();
  if (q.q) p.set("q", q.q);
  for (const k of FILTER_KEYS) if (q[k]?.length) p.set(k, q[k].join(","));
  if (q.sort && q.sort !== "relevance") p.set("sort", q.sort);
  if (q.page && q.page > 1) p.set("page", String(q.page));
  return p.toString().replaceAll("%2C", ",");
}

/** Ignore case and Latin accents; leave vowel signs in other scripts alone. */
export const fold = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").toLowerCase().replace(/[.,'’]/g, "").replace(/[\s-]+/g, " ").trim();

const namesOf = (p: Person) => [p.name, p.localName?.text ?? "", ...p.aliases].filter(Boolean).map(fold);

/** Edit distance, stopping early once it passes the limit. */
function within(a: string, b: string, limit: number): boolean {
  if (Math.abs(a.length - b.length) > limit) return false;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (Math.min(...next) > limit) return false;
    row = next;
  }
  return row[b.length] <= limit;
}
const similar = (typed: string, word: string) => typed === word || (typed.length >= 4 && within(typed, word, typed.length >= 7 ? 2 : 1));

export const NAME_MATCH = 2;
export const SPELLING_MATCH = 4;

/** 0 exact name, 1 exact alias, 2 prefix, 3 text match, 4 likely misspelling, -1 no match. */
export function rank(p: Person, query: string): number {
  const q = fold(query);
  if (!q) return 3;
  const [name, ...aliases] = namesOf(p);
  if (name === q) return 0;
  if (aliases.includes(q)) return 1;
  const words = [name, ...aliases].flatMap((n) => [n, ...n.split(" ")]);
  const typed = q.split(" ");
  if (words.some((w) => w.startsWith(q)) || [name, ...aliases].some((n) => typed.every((t) => n.split(" ").some((w) => w.startsWith(t))))) return NAME_MATCH;
  const text = fold([p.name, ...p.aliases, p.role, p.summary, ...p.professions].join(" "));
  if (typed.every((t) => text.includes(t))) return 3;
  return [name, ...aliases].some((n) => typed.every((t) => n.split(" ").some((w) => similar(t, w)))) ? SPELLING_MATCH : -1;
}

/** Spelling guesses are only useful when nothing matches properly. */
function dropGuesses<T extends { r: number }>(matches: T[]): T[] {
  const real = matches.filter((m) => m.r < SPELLING_MATCH);
  return real.length ? real : matches;
}

const decadeOf = (p: Person) => `${Math.floor(yearOf(p.born) / 10) * 10}s`;
const valuesOf: Record<FilterKey, (p: Person) => string[]> = {
  profession: (p) => p.professions,
  country: (p) => p.countries,
  decade: (p) => [decadeOf(p)],
  status: (p) => [p.died ? "deceased" : "living"],
};

export type Facets = Record<FilterKey, Record<string, number>>;

export function searchPeople(people: Person[], query: Query) {
  const collator = new Intl.Collator("en");
  const ranked = people
    .map((p) => ({ p, r: rank(p, query.q) }))
    .filter(({ p, r }) => r >= 0 && FILTER_KEYS.every((k) => !query[k].length || valuesOf[k](p).some((v) => query[k].includes(v))));

  const matches = dropGuesses(ranked);

  const byId = (a: Person, b: Person) => (a.id < b.id ? -1 : 1);
  matches.sort((a, b) => {
    if (query.sort === "updated") return b.p.updated.localeCompare(a.p.updated) || byId(a.p, b.p);
    if (query.sort === "name" || !query.q) return collator.compare(a.p.name, b.p.name) || byId(a.p, b.p);
    return a.r - b.r || byId(a.p, b.p);
  });

  const start = (query.page - 1) * PAGE_SIZE;
  // The person the visitor most likely meant, when the words match a name.
  const first = query.q && query.page === 1 && query.sort === "relevance" ? matches[0] : undefined;
  const best = first && first.r !== 3 ? { person: first.p, corrected: first.r === SPELLING_MATCH } : null;
  return { best, items: matches.slice(start, start + PAGE_SIZE).map((m) => m.p), total: matches.length, page: query.page, pageSize: PAGE_SIZE };
}

export function facetsOf(people: Person[]): Facets {
  const f: Facets = { profession: {}, country: {}, decade: {}, status: {} };
  for (const p of people) for (const k of FILTER_KEYS) for (const v of valuesOf[k](p)) f[k][v] = (f[k][v] ?? 0) + 1;
  return f;
}

export function suggestPeople(people: Person[], q: string) {
  if ([...q.trim()].length < 2) return [];
  return dropGuesses(people.map((p) => ({ p, r: rank(p, q) })).filter((m) => m.r >= 0))
    .sort((a, b) => a.r - b.r || (a.p.id < b.p.id ? -1 : 1))
    .slice(0, 8)
    .map((m) => m.p);
}
