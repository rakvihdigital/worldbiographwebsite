"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { lifespan } from "@/lib/dates";
import type { PersonCard } from "@/lib/types";
import { SearchBox } from "./search-box";

// Place on the stage by distance from the featured person.
const PLACE: Record<string, string> = {
  "0": "z-30 scale-100 opacity-100",
  "1": "z-20 translate-x-[86%] scale-[0.78] opacity-75 hover:opacity-100",
  "-1": "z-20 -translate-x-[86%] scale-[0.78] opacity-75 hover:opacity-100",
  "2": "z-10 translate-x-[158%] scale-[0.6] opacity-45 hover:opacity-80",
  "-2": "z-10 -translate-x-[158%] scale-[0.6] opacity-45 hover:opacity-80",
};

/** Full-screen opening. One featured portrait at a time, with the next ones waiting in the wings. */
export function HeroStage({ people }: { people: PersonCard[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false); // pointer or keyboard focus is on the stage
  const [still, setStill] = useState(true); // reduced motion, until we know otherwise
  const n = people.length;

  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setStill(m.matches);
    read();
    m.addEventListener("change", read);
    return () => m.removeEventListener("change", read);
  }, []);
  const running = !paused && !held && !still;
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % n), 6500);
    return () => clearTimeout(t);
  }, [running, active, n]);

  const offset = (i: number) => { const d = (i - active + n) % n; return d > n / 2 ? d - n : d; };
  const person = people[active];

  return (
    <section className="relative isolate flex min-h-svh flex-col overflow-hidden pt-[84px] text-center">
      {/* The featured portrait, out of focus, lights the whole room. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {people.map((p, i) => p.thumbnail && (
          <Image key={p.id} src={p.thumbnail} alt="" fill sizes="64px" className={`scale-125 object-cover blur-3xl transition-opacity duration-[1600ms] ${i === active ? "opacity-35" : "opacity-0"}`} />
        ))}
        <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_35%,rgb(217_191_138/0.16),transparent),linear-gradient(to_bottom,rgb(7_15_34/0.55),rgb(7_15_34/0.35)_35%,#070f22_92%)]" />
      </div>

      <div onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}
        className="relative mx-auto h-[clamp(270px,47svh,520px)] w-full max-w-[1500px] [mask-image:linear-gradient(to_bottom,#000_62%,transparent_99%)]">
        {people.map((p, i) => {
          const d = offset(i);
          const shown = Math.abs(d) <= 2;
          const picture = p.thumbnail && <Image src={p.thumbnail} alt={d === 0 ? `Portrait of ${p.name}` : ""} fill preload={i === 0} loading={i === 0 ? undefined : "eager"} sizes="(min-width:768px) 420px, 60vw" className="object-cover" style={{ objectPosition: p.focal }} />;
          const cls = `print absolute inset-y-0 left-1/2 -ml-[calc(clamp(270px,47svh,520px)*0.41)] aspect-[0.82] overflow-hidden rounded-3xl shadow-[0_30px_90px_-20px_rgb(0_0_0/0.8)] transition-[transform,opacity] duration-[1100ms] ease-[cubic-bezier(0.25,0.8,0.2,1)] ${PLACE[d] ?? "scale-50 opacity-0"}`;
          return d === 0
            ? <Link key={p.id} href={`/${p.slug}`} className={cls}>{picture}</Link>
            : <button key={p.id} type="button" tabIndex={-1} aria-hidden="true" disabled={!shown} onClick={() => setActive(i)} className={`${cls} disabled:cursor-default`}>{picture}</button>;
        })}
      </div>

      <div className="relative z-40 mx-auto -mt-[clamp(56px,10svh,110px)] flex w-full flex-1 flex-col items-center px-5 pb-6">
        <h1 className="display enter max-w-5xl text-[clamp(2.7rem,min(7.2vw,11svh),6.6rem)] [text-shadow:0_4px_40px_rgb(7_15_34/0.9)]">Find the person <span className="goldtext italic [text-shadow:none]">behind the work</span></h1>
        <div className="enter mt-[clamp(18px,3svh,34px)] w-full max-w-2xl [--delay:.15s]"><SearchBox hideLabel /></div>

        <div className="mt-auto grid w-full max-w-5xl items-center justify-items-center gap-x-8 gap-y-2 pt-7 md:grid-cols-[1fr_auto_1fr]">
          <Link href={`/${person.slug}`} className="group w-full min-w-0 md:text-right">
            <span key={person.id} className="enter block"><b className="display block text-2xl group-hover:text-gold">{person.name}</b><span className="block truncate text-[15px] text-mist">{person.role}, {lifespan(person).toLowerCase()}</span></span>
          </Link>
          <div className="flex items-center" role="group" aria-label="Featured people">
            {people.map((p, i) => (
              <button key={p.id} type="button" aria-label={`Show ${p.name}`} aria-pressed={i === active} onClick={() => setActive(i)} className="group grid h-11 w-9 place-items-center sm:w-11">
                <span className="h-1 w-7 overflow-hidden rounded-full bg-white/25 group-hover:bg-white/50 sm:w-9">{i === active && <span key={`${active}${running}`} className={`block h-full rounded-full bg-gold ${running ? "fill" : ""}`} />}</span>
              </button>
            ))}
          </div>
          <div className="md:justify-self-start"><button type="button" onClick={() => setPaused(!paused)} className="min-h-11 text-[15px] text-mist underline underline-offset-4 hover:text-gold motion-reduce:hidden">{paused ? "Play" : "Pause"}</button></div>
        </div>
      </div>
    </section>
  );
}
