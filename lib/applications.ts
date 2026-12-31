import "server-only";
/**
 * Profile applications. Until Supabase is connected they are kept in the
 * .data folder on this computer, and only while running `npm run dev`:
 * the admin has no login yet, so production must not collect private details.
 */
import { randomBytes, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { people } from "@/data/people";
import { pages } from "@/data/site";
import type { ApplicationInput } from "./application-rules";
import { today } from "./dates";
import { fold } from "./search";
import type { Person } from "./types";

export type Application = ApplicationInput & {
  id: string; reference: string; receivedAt: string; status: "New" | "Approved" | "Declined";
  photo: { width: number; height: number } | null;
  slug?: string; decidedAt?: string; reason?: string;
};

export const storeReady = () => process.env.NODE_ENV === "development";
const DIR = path.join(/* turbopackIgnore: true */ process.cwd(), ".data");
const FILE = path.join(DIR, "applications.json");
const photoFile = (id: string) => path.join(DIR, "photos", `${id}.webp`);

export async function listApplications(): Promise<Application[]> {
  if (!storeReady()) return [];
  try {
    return JSON.parse(await readFile(FILE, "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}

// One write at a time, across every module instance in this process.
const g = globalThis as { wbQueue?: Promise<unknown> };
function change<T>(edit: (all: Application[]) => T): Promise<T> {
  const run = async () => {
    const all = await listApplications();
    const result = edit(all);
    await mkdir(DIR, { recursive: true });
    await writeFile(`${FILE}.tmp`, JSON.stringify(all, null, 2));
    await rename(`${FILE}.tmp`, FILE);
    return result;
  };
  const next = (g.wbQueue ?? Promise.resolve()).then(run, run);
  g.wbQueue = next.catch(() => {});
  return next;
}

export class UnreadablePhoto extends Error {}

export async function addApplication(input: ApplicationInput, photo: Buffer | null): Promise<string> {
  const id = randomUUID();
  let size: Application["photo"] = null;
  if (photo) {
    await mkdir(path.join(DIR, "photos"), { recursive: true });
    try {
      // Re-encoding removes location and camera data, and matches the site's single tone.
      const info = await sharp(photo, { limitInputPixels: 50_000_000 }).rotate().flatten({ background: "#888" }).grayscale().normalise({ lower: 1, upper: 99 }).resize({ width: 960, height: 1400, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toFile(photoFile(id));
      size = { width: info.width, height: info.height };
    } catch {
      throw new UnreadablePhoto();
    }
  }
  const code = randomBytes(5).toString("hex").toUpperCase();
  const reference = `WB-${code.slice(0, 5)}-${code.slice(5)}`;
  await change((all) => { all.unshift({ ...input, id, reference, receivedAt: new Date().toISOString(), status: "New", photo: size }); });
  return reference;
}

const RESERVED = new Set(["people", "professions", "countries", "collections", "stories", "corrections", "contact", "apply", "admin", "api", "portraits", "a-z", ...Object.keys(pages)]);
function freeSlug(name: string, taken: Set<string>) {
  const base = fold(name).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "person";
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (!RESERVED.has(slug) && !taken.has(slug)) return slug;
  }
}

export const approve = (id: string) => change((all) => {
  const a = all.find((x) => x.id === id);
  if (!a || a.status === "Approved") return;
  // An address stays with its person, even after the page is taken down.
  a.slug ??= freeSlug(a.name, new Set([...people.map((p) => p.slug), ...all.flatMap((x) => x.slug ?? [])]));
  Object.assign(a, { status: "Approved", decidedAt: new Date().toISOString(), reason: undefined });
});
export const decline = (id: string, reason: string) => change((all) => {
  const a = all.find((x) => x.id === id);
  if (a) Object.assign(a, { status: "Declined", decidedAt: new Date().toISOString(), reason });
});

export async function readPhoto(id: string) {
  const a = (await listApplications()).find((x) => x.id === id && x.photo);
  return a ? readFile(photoFile(a.id)) : null;
}

/** Builds the public record by hand, so private fields such as email cannot leak. */
function toPerson(a: Application): Person {
  const url = new URL(a.source);
  return {
    id: `app-${a.id}`, slug: a.slug!, name: a.name, aliases: [], born: a.born, birthplace: a.birthplace, role: a.role,
    professions: a.professions, countries: [a.country], summary: a.summary,
    biography: [{ heading: "Life and work", text: a.biography.split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean) }],
    timeline: [{ date: a.born, title: `Born in ${a.birthplace}` }], positions: [], works: [], honours: [],
    sources: [{ publisher: url.hostname.replace(/^www\./, ""), title: "Reference supplied with the application", url: url.href, accessed: (a.decidedAt ?? today()).slice(0, 10) }],
    portrait: a.photo && { src: `/api/v1/photos/${a.id}`, ...a.photo, artist: a.photoCredit, license: "used with permission", licenseUrl: null, page: "" },
    focal: "50% 20%", updated: (a.decidedAt ?? a.receivedAt).slice(0, 10), applied: true,
  };
}
export const approvedPeople = async () => (await listApplications()).filter((a) => a.status === "Approved" && a.slug).map(toPerson);
