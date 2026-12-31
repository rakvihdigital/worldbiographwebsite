import "server-only";
/**
 * The only place pages and API routes read content from.
 *
 * It serves the sample files in /data today. To connect Supabase, rewrite the
 * bodies of these functions; their signatures and callers can stay as they are.
 */
import { cache } from "react";
import { people } from "@/data/people";
import { collections, countries, professions } from "@/data/taxonomy";
import { stories } from "@/data/stories";
import { approvedPeople } from "./applications";
import { facetsOf, searchPeople, suggestPeople, type Query } from "./search";
import type { Person, PersonCard } from "./types";

export const toCard = (p: Person): PersonCard => ({
  id: p.id, slug: p.slug, name: p.name, role: p.role, summary: p.summary, professions: p.professions,
  countries: p.countries, born: p.born, died: p.died, focal: p.focal, thumbnail: p.portrait?.src ?? null,
});

const live = cache(async (): Promise<Person[]> => [...people, ...(await approvedPeople())]);

export async function listPeople(query: Query) {
  const all = await live();
  const { items, ...rest } = searchPeople(all, query);
  return { ...rest, items: items.map(toCard), facets: facetsOf(all) };
}
export const suggest = async (q: string) => suggestPeople(await live(), q).map(toCard);
export const allCards = async () => (await live()).map(toCard);
export const getPerson = cache(async (slug: string) => (await live()).find((p) => p.slug === slug) ?? null);

export async function cardsBySlug(slugs: string[]) {
  const all = await live();
  return slugs.flatMap((s) => all.filter((p) => p.slug === s)).map(toCard);
}

/** People who share the most professions, then countries. */
export async function relatedPeople(person: Person, limit = 4) {
  const shared = (a: string[], b: string[]) => a.filter((x) => b.includes(x)).length;
  return (await live())
    .filter((p) => p.id !== person.id)
    .map((p) => ({ p, score: shared(p.professions, person.professions) * 2 + shared(p.countries, person.countries) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || (a.p.id < b.p.id ? -1 : 1))
    .slice(0, limit)
    .map((x) => toCard(x.p));
}

/** Only terms with at least one published person, so no directory page is empty. */
export async function listProfessions() {
  const used = new Set((await live()).flatMap((p) => p.professions));
  return professions.filter((p) => used.has(p.slug));
}
export async function listCountries() {
  const used = new Set((await live()).flatMap((p) => p.countries));
  return countries.filter((c) => used.has(c.code));
}
export const listStories = async () => stories;
export const getStory = async (slug: string) => stories.find((s) => s.slug === slug) ?? null;
export const storiesAbout = async (slug: string) => stories.filter((s) => s.people.includes(slug));

export async function listCollections() {
  const known = new Set((await live()).map((p) => p.slug));
  return collections.map((c) => ({ ...c, people: c.people.filter((s) => known.has(s)) })).filter((c) => c.people.length);
}
export const getCollection = async (slug: string) => (await listCollections()).find((c) => c.slug === slug) ?? null;
