"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { PersonCard } from "@/lib/types";
import { lifespan } from "@/lib/dates";
import { Portrait } from "./portrait";

/** Name search with suggestions. Works as a plain form before JavaScript loads. */
export function SearchBox({ defaultValue = "", hidden = {}, hideLabel = false }: { defaultValue?: string; hidden?: Record<string, string>; hideLabel?: boolean }) {
  const router = useRouter();
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  const [items, setItems] = useState<PersonCard[]>([]);
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [attempt, setAttempt] = useState(0);
  const typed = useRef(false);

  useEffect(() => {
    const q = value.trim();
    if (!typed.current || [...q].length < 2) { setItems([]); setState("idle"); return; }
    const ctl = new AbortController(); // drops outdated responses
    const timer = setTimeout(async () => {
      setState("loading");
      try {
        const res = await fetch(`/api/v1/suggest?q=${encodeURIComponent(q)}`, { signal: ctl.signal });
        if (!res.ok) throw new Error(String(res.status));
        setItems((await res.json()).items);
        setActive(-1);
        setState("ready");
      } catch {
        if (!ctl.signal.aborted) setState("error");
      }
    }, 250);
    return () => { clearTimeout(timer); ctl.abort(); };
  }, [value, attempt]);

  const go = (p: PersonCard) => { setOpen(false); router.push(`/${p.slug}`); };
  const show = open && state !== "idle";

  return (
    <form action="/people" role="search" className="relative" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <label htmlFor={`${id}-q`} className={hideLabel ? "sr-only" : "mb-3 block font-semibold text-gold"}>Search by name or alias</label>
      <div className="glass flex rounded-full p-1.5 shadow-[0_20px_60px_-20px_rgb(0_0_0/0.9)] transition-colors focus-within:border-gold">
        <input
          id={`${id}-q`} name="q" type="search" autoComplete="off" value={value} placeholder="Try “Virat Kohli”"
          role="combobox" aria-expanded={show && items.length > 0} aria-controls={`${id}-list`} aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
          onChange={(e) => { typed.current = true; setValue(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
            if (!show || !items.length) return;
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((active + 1) % items.length); }
            if (e.key === "ArrowUp") { e.preventDefault(); setActive((active - 1 + items.length) % items.length); }
            if (e.key === "Enter" && active >= 0) { e.preventDefault(); go(items[active]); }
          }}
          className="min-h-13 w-full min-w-0 rounded-full bg-transparent pl-5 pr-2 text-lg text-ivory outline-none placeholder:text-mist"
        />
        {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        <button className="btn shrink-0 bg-gold px-7 text-navy hover:bg-gold-2">Search</button>
      </div>
      {show && (
        <div className="absolute inset-x-0 top-full z-20 mt-2 max-h-[46vh] overflow-y-auto rounded-2xl border border-white/15 bg-panel p-2 text-left text-ivory shadow-2xl">
          <ul id={`${id}-list`} role="listbox" aria-label="Suggested people">
            {items.map((p, i) => (
              <li key={p.id} id={`${id}-${i}`} role="option" aria-selected={i === active} onMouseDown={(e) => e.preventDefault()} onClick={() => go(p)} onMouseEnter={() => setActive(i)}
                className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 aria-selected:bg-white/10">
                <Portrait src={p.thumbnail} name={p.name} focal={p.focal} decorative sizes="44px" className="h-[52px] w-[42px] shrink-0 rounded-sm" />
                <span className="min-w-0"><b className="block">{p.name}</b><span className="block text-[15px] text-mist">{p.role}, {lifespan(p).toLowerCase()}</span></span>
              </li>
            ))}
          </ul>
          <div role="status" className="text-[15px] text-mist">
            {state === "loading" && !items.length && <p className="p-3">Searching…</p>}
            {state === "ready" && !items.length && <p className="p-3">No names match “{value.trim()}”. Press Search to look through full profiles.</p>}
            {state === "error" && <p className="p-3">Suggestions could not load. <button type="button" className="link font-semibold text-ivory" onClick={() => setAttempt(attempt + 1)}>Try again</button></p>}
          </div>
        </div>
      )}
    </form>
  );
}
