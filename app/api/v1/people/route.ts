import type { NextRequest } from "next/server";
import { problem } from "@/lib/http";
import { listPeople } from "@/lib/repo";
import { FILTER_KEYS, parseQuery, SORTS, type Sort } from "@/lib/search";

const ALLOWED = ["q", "sort", "page", ...FILTER_KEYS] as string[];

export async function GET(req: NextRequest) {
  const raw = Object.fromEntries([...new Set(req.nextUrl.searchParams.keys())].map((k) => [k, req.nextUrl.searchParams.getAll(k)]));
  const errors: Record<string, string> = {};
  for (const k of Object.keys(raw)) if (!ALLOWED.includes(k)) errors[k] = "Unknown filter";
  if (raw.sort && !SORTS.includes(raw.sort[0] as Sort)) errors.sort = `Use one of ${SORTS.join(", ")}`;
  if (raw.page && !/^[1-9]\d{0,5}$/.test(raw.page[0])) errors.page = "Use a whole number from 1";

  const result = await listPeople(parseQuery(raw));
  const query = parseQuery(raw);
  for (const k of FILTER_KEYS) {
    const bad = query[k].filter((v) => !(v in result.facets[k]) && !(k === "status" && ["living", "deceased"].includes(v)) && !(k === "decade" && /^\d{3}0s$/.test(v)));
    if (bad.length) errors[k] = `Unknown value: ${bad.join(", ")}`;
  }
  if (Object.keys(errors).length) return problem(400, "invalid_filter", "One or more filters are not recognised.", errors);

  const { best: _best, ...page } = result;
  return Response.json({
    ...page,
    items: result.items.map(({ id, slug, name, summary, professions, countries, thumbnail }) => ({ id, slug, name, summary, roles: professions, country: countries, thumbnail })),
  });
}
