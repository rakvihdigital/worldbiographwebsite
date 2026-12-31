import { countries, professions } from "@/data/taxonomy";
import type { FilterKey } from "./search";

export const countryName = (code: string) => countries.find((c) => c.code === code)?.name ?? code;
export const professionName = (slug: string) => professions.find((p) => p.slug === slug)?.name ?? slug;

export function filterLabel(key: FilterKey, value: string) {
  if (key === "country") return countryName(value);
  if (key === "profession") return professionName(value);
  if (key === "decade") return `Born ${value}`;
  return value === "living" ? "Living" : value === "deceased" ? "Deceased" : value;
}
