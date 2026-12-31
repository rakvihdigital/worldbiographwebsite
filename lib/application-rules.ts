import { countries, professions } from "@/data/taxonomy";
import { isValidPartialDate, today } from "./dates";

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const PHOTO_MAX_MB = 5;

export type ApplicationInput = {
  name: string; relationship: string; email: string; born: string; birthplace: string; role: string;
  professions: string[]; country: string; summary: string; biography: string; source: string; photoCredit: string; consent: string;
};
export const TEXT_FIELDS = ["name", "relationship", "email", "born", "birthplace", "role", "country", "summary", "biography", "source", "photoCredit", "consent"] as const;

export const isUrl = (s: string) => { try { return ["http:", "https:"].includes(new URL(s).protocol); } catch { return false; } };

/** Shared by the form and the API. */
export function validateApplication(a: ApplicationInput, photo: { size: number; type: string } | null): Record<string, string> {
  const e: Record<string, string> = {};
  const length = (k: "name" | "role" | "summary" | "biography" | "birthplace", min: number, max: number, empty: string) => {
    if (a[k].length < min) e[k] = empty;
    else if (a[k].length > max) e[k] = `Keep this under ${max} characters.`;
  };
  length("name", 2, 100, "Enter the full name.");
  if (!/\p{L}/u.test(a.name)) e.name = "Enter the full name.";
  length("role", 3, 80, "Say what they do in a few words.");
  if (!a.professions.length || a.professions.some((p) => !professions.some((x) => x.slug === p))) e.professions = "Choose at least one profession.";
  if (!isValidPartialDate(a.born) || a.born > today()) e.born = "Use a year, such as 1988, or a full date, such as 1988-11-05.";
  length("birthplace", 2, 100, "Enter the town and country of birth.");
  if (!countries.some((c) => c.code === a.country)) e.country = "Choose a country.";
  length("summary", 40, 300, "Write at least 40 characters.");
  length("biography", 100, 6000, "Write at least 100 characters.");
  if (!isUrl(a.source)) e.source = "Add a full link, starting with https://";
  if (photo && !PHOTO_TYPES.includes(photo.type)) e.photo = "Use a JPG, PNG or WebP image.";
  else if (photo && photo.size > PHOTO_MAX_MB * 1024 * 1024) e.photo = `Use an image under ${PHOTO_MAX_MB} MB.`;
  if (photo && !a.photoCredit) e.photoCredit = "Tell us who took or owns the photo.";
  if (a.photoCredit.length > 120) e.photoCredit = "Keep this under 120 characters.";
  if (!["self", "representative"].includes(a.relationship)) e.relationship = "Choose one.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email) || a.email.length > 254) e.email = "Enter an email address we can reply to.";
  if (a.consent !== "yes") e.consent = "Please confirm this before sending.";
  return e;
}
