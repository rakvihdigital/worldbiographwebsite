"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { yearOf } from "@/lib/dates";
import type { PersonCard } from "@/lib/types";

/** Every life as a line on one axis. Move the year to see who was alive together. */
export function Lifelines({ people, now }: { people: PersonCard[]; now: number }) {
  const [year, setYear] = useState(1913);
  const [playing, setPlaying] = useState(false);
  const rows = useMemo(() => people.map((p) => ({ ...p, from: yearOf(p.born), to: p.died ? yearOf(p.died) : now })).sort((a, b) => a.from - b.from), [people, now]);
  const min = Math.floor((rows[0]?.from ?? 1800) / 10) * 10;
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setYear((y) => Math.min(now, y + 1)), 70);
    return () => clearInterval(timer);
  }, [playing, now]);
  useEffect(() => { if (year >= now) setPlaying(false); }, [year, now]);
  const x = (y: number) => ((y - min) / (now - min)) * 100;
  const alive = rows.filter((r) => r.from <= year && r.to >= year).length;
  const ticks = [];
  for (let t = Math.ceil(min / 50) * 50; t < now; t += 50) ticks.push(t);

  return (
    <section aria-labelledby="lifelines" className="relative isolate">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_45%_at_50%_30%,rgb(42_58_97/0.55),transparent)]" />
      <div className="wrap py-14 md:py-20">
        <div className="reveal mx-auto max-w-3xl text-center">
          <div>
            <h2 id="lifelines" className="display text-[clamp(2.7rem,6.4vw,5.25rem)]">Who was alive in <span className="goldtext tabular-nums">{year}</span>?</h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-ivory/85" aria-live={playing ? "off" : "polite"}>{alive === 1 ? "One of these people was" : `${alive} of these ${rows.length} people were`} living in {year}. Drag to another year, or open any line to read the life.</p>
          </div>
          <div className="mx-auto mt-7 flex max-w-2xl items-center gap-5">
          <button type="button" className="btn shrink-0 bg-gold text-navy hover:bg-gold-2" onClick={() => { if (!playing && year >= now) setYear(min); setPlaying(!playing); }}>{playing ? "Pause" : "Play the years"}</button>
          <label className="block flex-1">
            <span className="sr-only">Year</span>
            <input type="range" min={min} max={now} value={year} onChange={(e) => { setPlaying(false); setYear(Number(e.target.value)); }} className="block h-11 w-full accent-gold" />
          </label>
          </div>
        </div>

        <div className="glass mt-12 rounded-3xl px-4 pb-6 pt-14 md:px-10 md:pb-9">
        <div className="relative">
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-[8.5rem] right-0 sm:left-48">
            {ticks.map((t) => <span key={t} className="absolute inset-y-0 border-l border-white/12" style={{ left: `${x(t)}%` }}><span className={`absolute -top-6 -translate-x-1/2 text-[14px] text-mist ${t % 100 ? "max-sm:hidden" : ""}`}>{t}</span></span>)}
            <span className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-gold" style={{ left: `${x(year)}%` }} />
          </div>
          <ul className="pt-2">
            {rows.map((r) => {
              const on = r.from <= year && r.to >= year;
              return (
                <li key={r.id}>
                  <Link href={`/${r.slug}`} className="group grid min-h-8 grid-cols-[8.5rem_1fr] items-center rounded-full hover:bg-white/10 sm:grid-cols-[12rem_1fr]">
                    <span className={`truncate pr-3 text-[15px] ${on ? "font-semibold" : "text-mist"}`}>{r.name}<span className="sr-only">, {r.from} to {r.died ? r.to : "present"}</span></span>
                    <span aria-hidden="true" className="reveal-draw relative h-8">
                      <span className={`absolute top-1/2 -translate-y-1/2 transition-[height,background-color] duration-300 ${on ? "h-[5px] rounded-full bg-gold" : "h-px bg-mist/50"}`} style={{ left: `${x(r.from)}%`, width: `${x(r.to) - x(r.from)}%` }} />
                      <span className={`absolute top-1/2 size-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full ${on ? "bg-gold" : "bg-[#6f7da3]"}`} style={{ left: `${x(r.from)}%` }} />
                      {r.died && <span className={`absolute top-1/2 size-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-navy ${on ? "border-gold" : "border-[#6f7da3]"}`} style={{ left: `${x(r.to)}%` }} />}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
        </div>
      </div>
    </section>
  );
}
