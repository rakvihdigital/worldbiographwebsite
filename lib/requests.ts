export const REQUEST_TYPES = {
  correction: "Correct a fact",
  removal: "Ask for something to be removed",
  representative: "I am this person, or represent them",
  copyright: "Copyright complaint",
  general: "Something else",
} as const;
export type RequestType = keyof typeof REQUEST_TYPES;

export type RequestInput = { type: string; profile: string; email: string; message: string; evidence: string };

const isUrl = (s: string) => { try { return ["http:", "https:"].includes(new URL(s).protocol); } catch { return false; } };

/** Shared by the form and the API, so both apply the same rules. */
export function validateRequest(r: RequestInput): Record<string, string> {
  const e: Record<string, string> = {};
  if (!Object.hasOwn(REQUEST_TYPES, r.type)) e.type = "Choose what this is about.";
  if (r.type !== "general" && !isUrl(r.profile)) e.profile = "Paste the full link to the page, starting with https://";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email) || r.email.length > 254) e.email = "Enter an email address we can reply to.";
  if (r.message.trim().length < 20) e.message = "Tell us a little more: at least 20 characters.";
  if (r.message.length > 5000) e.message = "Keep this under 5,000 characters.";
  if (r.evidence && !isUrl(r.evidence)) e.evidence = "Use a full link, starting with https://";
  return e;
}
