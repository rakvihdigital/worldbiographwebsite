import type { PartialDate } from "./types";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export const yearOf = (d: PartialDate) => Number(d.slice(0, 4));

/** Real calendar date with year, year-month or full precision. */
export function isValidPartialDate(d: string): boolean {
  const m = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(d);
  if (!m) return false;
  const month = m[2] ? Number(m[2]) : 1;
  const day = m[3] ? Number(m[3]) : 1;
  if (month < 1 || month > 12) return false;
  return day >= 1 && day <= new Date(Date.UTC(Number(m[1]), month, 0)).getUTCDate();
}

export function formatDate(d: PartialDate): string {
  const [y, m, day] = d.split("-");
  if (!m) return y;
  return `${day ? `${Number(day)} ` : ""}${MONTHS[Number(m) - 1]} ${y}`;
}

/** Age, or null when either date is too imprecise to be certain. */
export function ageAt(born: PartialDate, end: PartialDate): number | null {
  if (born.length < 10 || end.length < 10) return null;
  const years = yearOf(end) - yearOf(born);
  return end.slice(5) < born.slice(5) ? years - 1 : years;
}

export const today = (): PartialDate => new Date().toISOString().slice(0, 10);

export const lifespan = (p: { born: PartialDate; died?: PartialDate }) =>
  p.died ? `${yearOf(p.born)}–${yearOf(p.died)}` : `Born ${yearOf(p.born)}`;
