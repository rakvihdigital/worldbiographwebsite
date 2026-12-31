import type { MetadataRoute } from "next";
import { pages, site } from "@/data/site";
import { allCards, listCollections, listCountries, listProfessions, listStories } from "@/lib/repo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [people, collections, countries, professions, stories] = await Promise.all([allCards(), listCollections(), listCountries(), listProfessions(), listStories()]);
  return [
    "", "/people", "/people/a-z", "/professions", "/countries", "/stories", "/corrections", "/contact", "/apply",
    ...Object.keys(pages).map((p) => `/${p}`), ...people.map((p) => `/${p.slug}`), ...collections.map((c) => `/collections/${c.slug}`),
    ...countries.map((c) => `/countries/${c.slug}`), ...professions.map((p) => `/professions/${p.slug}`), ...stories.map((s) => `/stories/${s.slug}`),
  ].map((path) => ({ url: site.url + path }));
}
