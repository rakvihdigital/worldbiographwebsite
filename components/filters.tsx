"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { FILTER_KEYS, toSearchParams, type Facets, type FilterKey, type Query } from "@/lib/search";
import { filterLabel } from "@/lib/labels";

const TITLES: Record<FilterKey, string> = { profession: "Profession", country: "Country", decade: "Birth decade", status: "Living or deceased" };
const SORT_LABEL = { relevance: "Relevance", name: "Name, A to Z", updated: "Recently updated" };

const add = (q: Query, k: FilterKey, v: string): Query => ({ ...q, [k]: [...q[k], v], page: 1 });
const remove = (q: Query, k: FilterKey, v: string): Query => ({ ...q, [k]: q[k].filter((x) => x !== v), page: 1 });
const clear = (q: Query): Query => ({ ...q, q: "", profession: [], country: [], decade: [], status: [], page: 1 });
const isFiltered = (q: Query) => Boolean(q.q) || FILTER_KEYS.some((k) => q[k].length);

function Fields({ query, facets, onChange }: { query: Query; facets: Facets; onChange: (q: Query) => void }) {
  return FILTER_KEYS.map((k) => (
    <label key={k} className="block">
      <span className="mb-1 block text-[15px] font-semibold">{TITLES[k]}</span>
      <select className="field" value="" onChange={(e) => onChange(add(query, k, e.target.value))}>
        <option value="">{query[k].length ? "Add another" : "Any"}</option>
        {Object.entries(facets[k])
          .filter(([v]) => !query[k].includes(v))
          .sort(([a], [b]) => filterLabel(k, a).localeCompare(filterLabel(k, b)))
          .map(([v, n]) => <option key={v} value={v}>{filterLabel(k, v)} ({n})</option>)}
      </select>
    </label>
  ));
}

function Chips({ query, onChange }: { query: Query; onChange: (q: Query) => void }) {
  if (!isFiltered(query)) return null;
  const chip = "enter inline-flex min-h-10 items-center gap-2 rounded-full bg-gold px-4 text-[15px] font-semibold text-navy hover:bg-gold-2";
  return (
    <ul className="flex flex-wrap items-center justify-center gap-2" aria-label="Active filters">
      {query.q && <li><button type="button" className={chip} onClick={() => onChange({ ...query, q: "", page: 1 })}>“{query.q}” <span aria-hidden="true">×</span><span className="sr-only">remove</span></button></li>}
      {FILTER_KEYS.flatMap((k) => query[k].map((v) => (
        <li key={k + v}><button type="button" className={chip} onClick={() => onChange(remove(query, k, v))}>{filterLabel(k, v)} <span aria-hidden="true">×</span><span className="sr-only">remove</span></button></li>
      )))}
      <li><button type="button" className="link min-h-10 px-2 font-semibold" onClick={() => onChange(clear(query))}>Clear all</button></li>
    </ul>
  );
}

export function Filters({ query, facets, total }: { query: Query; facets: Facets; total: number }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(query);
  const count = FILTER_KEYS.reduce((n, k) => n + query[k].length, 0);
  const go = (q: Query) => {
    const s = toSearchParams(q);
    router.push(s ? `/people?${s}` : "/people", { scroll: false });
  };

  return (
    <div className="space-y-5">
      <div className="hidden grid-cols-4 gap-4 md:grid"><Fields query={query} facets={facets} onChange={go} /></div>
      <button type="button" className="btn w-full border border-gold/60 md:hidden" onClick={() => { setDraft(query); dialog.current?.showModal(); }}>
        Filters{count ? ` (${count})` : ""}
      </button>
      <Chips query={query} onChange={go} />
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-4">
        <p role="status" className="text-lg"><b>{total}</b> {total === 1 ? "person" : "people"}</p>
        <label className="flex items-center gap-3 text-[15px]">
          <span className="shrink-0 font-semibold">Sort by</span>
          <select className="field w-auto" value={query.sort} onChange={(e) => go({ ...query, sort: e.target.value as Query["sort"], page: 1 })}>
            {Object.entries(SORT_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
      </div>

      {/* A native dialog traps focus and returns it to the button on close. */}
      <dialog ref={dialog} aria-labelledby="filters-title" className="m-0 h-dvh max-h-none w-full max-w-none bg-navy p-5 text-ivory md:hidden">
        <div className="flex min-h-full flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 id="filters-title" className="display text-3xl">Filters</h2>
            <button type="button" className="btn border border-gold/60" onClick={() => dialog.current?.close()}>Close</button>
          </div>
          <Fields query={draft} facets={facets} onChange={setDraft} />
          <Chips query={draft} onChange={setDraft} />
          <div className="mt-auto grid grid-cols-2 gap-3 pt-4">
            <button type="button" className="btn border border-gold/60" onClick={() => setDraft({ ...clear(draft), q: draft.q })}>Reset</button>
            <button type="button" className="btn bg-gold text-navy" onClick={() => { dialog.current?.close(); go(draft); }}>Apply</button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
