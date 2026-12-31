import Link from "next/link";
import { listPeople, relatedPeople } from "@/lib/repo";
import { PAGE_SIZE, toSearchParams, type Query } from "@/lib/search";
import { Filters } from "./filters";
import { PersonGrid } from "./person-card";
import { SearchBox } from "./search-box";
import { TopResult } from "./top-result";

export async function PeopleBrowser({ query }: { query: Query }) {
  const { items, total, facets, best } = await listPeople(query);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hidden = Object.fromEntries(new URLSearchParams(toSearchParams({ ...query, q: "", page: 1 })));
  const pageHref = (page: number) => `/people?${toSearchParams({ ...query, page })}`;
  const others = best ? items.filter((p) => p.id !== best.person.id) : items;
  const related = best && !others.length ? await relatedPeople(best.person) : [];

  return (
    <>
      <div id="search" className={`relative z-20 mx-auto max-w-2xl scroll-mt-28 px-5 text-center ${query.q ? "pt-28" : ""}`}><SearchBox key={query.q} defaultValue={query.q} hidden={hidden} hideLabel /></div>
      <div className="wrap space-y-12 py-8 md:py-10">
        {best && (
          <div>
            {best.corrected && <p className="mb-5 text-center text-lg" role="status">No exact match for “{query.q}”. Showing <b>{best.person.name}</b>.</p>}
            <TopResult person={best.person} />
          </div>
        )}
        {related.length > 0 && <section><h2 className="display mb-9 text-center text-4xl">Related people</h2><PersonGrid people={related} /></section>}
        <Filters query={query} facets={facets} total={total} />
        {others.length > 0 && <section><h2 className={best ? "display mb-9 text-center text-4xl" : "sr-only"}>{best ? "Other matches" : "Results"}</h2><PersonGrid people={others} priority={!best} /></section>}
        {!items.length && (
          <div className="mx-auto max-w-xl py-10 text-center">
            <h2 className="display text-4xl">Nobody matches all of that yet</h2>
            <p className="mt-4">Your search and filters are still on, shown above. Remove one, or <Link href="/people" className="link font-semibold">clear them all</Link>.</p>
            {query.q && <p className="mt-4">Know someone who should be here? <Link href="/apply" className="link font-semibold">Apply for a profile</Link>.</p>}
          </div>
        )}
        {pages > 1 && (
          <nav aria-label="Pages" className="flex items-center justify-center gap-8 border-t border-white/15 pt-6">
            {query.page > 1 && <Link className="btn border border-gold/60" href={pageHref(query.page - 1)}>Previous</Link>}
            <span>Page {query.page} of {pages}</span>
            {query.page < pages && <Link className="btn border border-gold/60" href={pageHref(query.page + 1)}>Next</Link>}
          </nav>
        )}
      </div>
    </>
  );
}
