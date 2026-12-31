import Link from "next/link";
import { ViewTransition } from "react";
import { ageAt, formatDate, today, yearOf } from "@/lib/dates";
import { countryName, professionName } from "@/lib/labels";
import type { Person } from "@/lib/types";
import { Portrait } from "./portrait";

/** The answer panel shown first when a search matches a person's name. */
export function TopResult({ person: p }: { person: Person }) {
  const age = p.died ? null : ageAt(p.born, today());
  const facts: [string, string][] = [
    ["Born", `${formatDate(p.born)}${age !== null ? ` (age ${age})` : ""}`], ["Birthplace", p.birthplace],
    ...(p.died ? [["Died", formatDate(p.died)] as [string, string]] : []),
    ["Profession", p.professions.map(professionName).join(", ")], ["Country", p.countries.map(countryName).join(", ")],
    ...(p.honours.length ? [["Latest honour", `${p.honours.at(-1)!.title}, ${p.honours.at(-1)!.year}`] as [string, string]] : []),
  ];
  const sections = [["biography", "Biography", p.biography.length], ["timeline", "Timeline", p.timeline.length], ["positions", "Positions", p.positions.length], ["work", "Work", p.works.length], ["honours", "Honours", p.honours.length], ["sources", "Sources", p.sources.length]].filter((s) => s[2]);
  const moments = p.timeline.filter((e) => yearOf(e.date) > yearOf(p.born)).slice(0, 4);
  const url = `/${p.slug}`;
  return (
    <section aria-labelledby="top-result" className="enter mx-auto max-w-5xl glass overflow-hidden rounded-3xl shadow-[0_40px_100px_-30px_rgb(0_0_0/0.9)]">
      <div className="grid md:grid-cols-[380px_minmax(0,1fr)]">
        <Link href={url} tabIndex={-1} aria-hidden="true" className="group relative block">
          <ViewTransition name={`portrait-${p.slug}`} share="portrait" default="none">
            <div className="h-full"><Portrait src={p.portrait?.src ?? null} name={p.name} focal={p.focal} decorative priority sizes="(min-width:768px) 320px, 92vw" className="aspect-[4/5] md:aspect-auto md:h-full md:min-h-[400px]" /></div>
          </ViewTransition>
        </Link>
        <div className="p-6 text-center md:p-9">
          <h2 id="top-result" className="display text-[clamp(2.4rem,5vw,3.9rem)]"><Link href={url} className="hover:underline hover:decoration-gold hover:decoration-2 hover:underline-offset-8">{p.name}</Link></h2>
          {p.localName && <p lang={p.localName.lang} dir="auto" className="mt-2 text-xl text-gold">{p.localName.text}</p>}
          <p className="mt-2 text-lg font-semibold">{p.role}</p>
          <p className="mx-auto mt-4 max-w-xl text-lg text-ivory/90">{p.summary}</p>
          <dl className="mt-6 grid grid-cols-2 gap-x-5 gap-y-4 border-y border-white/15 py-5 lg:grid-cols-3">{facts.map(([k, v]) => <div key={k}><dt className="text-[14px] text-mist">{k}</dt><dd className="font-semibold leading-snug">{v}</dd></div>)}</dl>
          <Link href={url} className="btn mt-6 bg-gold text-navy hover:bg-gold-2">Read the full profile</Link>
          <ul className="mt-3 flex flex-wrap justify-center gap-x-6">{sections.map(([id, label]) => <li key={id}><a href={`${url}#${id}`} className="link inline-flex min-h-11 items-center font-semibold">{label}</a></li>)}</ul>
        </div>
      </div>
      {moments.length > 1 && (
        <div className="relative bg-navy/70 px-6 py-8 text-center text-ivory">
          <span aria-hidden="true" className="draw absolute inset-x-0 top-[2.7rem] h-0.5 bg-gold max-sm:hidden [--delay:.3s]" />
          <ol className="grid gap-6 sm:auto-cols-fr sm:grid-flow-col">
            {moments.map((e) => <li key={e.title}><span aria-hidden="true" className="relative mx-auto block size-3 rounded-full bg-gold" /><b className="display mt-3 block text-2xl font-normal text-gold">{yearOf(e.date)}</b><span className="block text-[15px] leading-snug">{e.title}</span></li>)}
          </ol>
        </div>
      )}
    </section>
  );
}
