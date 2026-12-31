import Link from "next/link";
import { ViewTransition } from "react";
import { countryName } from "@/lib/labels";
import { lifespan } from "@/lib/dates";
import type { PersonCard as Card } from "@/lib/types";
import { Portrait } from "./portrait";

export function PersonCard({ person: p, priority = false }: { person: Card; priority?: boolean }) {
  return (
    <article className="group relative isolate overflow-hidden rounded-2xl text-center ring-1 ring-white/10 transition-[transform,box-shadow] duration-500 hover:-translate-y-2 hover:shadow-[0_30px_60px_-20px_rgb(0_0_0/0.8)] hover:ring-gold">
      <ViewTransition name={`portrait-${p.slug}`} share="portrait" default="none">
        <div><Portrait src={p.thumbnail} name={p.name} focal={p.focal} decorative priority={priority} className="aspect-[3/4]" sizes="(min-width:1100px) 300px, (min-width:640px) 45vw, 92vw" /></div>
      </ViewTransition>
      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-navy from-25% via-navy/80 via-60% to-transparent px-4 pb-5 pt-24">
        <h3 className="display text-[1.75rem]"><Link href={`/${p.slug}`} className="after:absolute after:inset-0 group-hover:text-gold">{p.name}</Link></h3>
        <p className="mt-1.5 leading-snug">{p.role}</p>
        <p className="mt-1 text-[15px] text-mist">{lifespan(p)}, {p.countries.map(countryName).join(" and ")}</p>
      </div>
    </article>
  );
}

export function PersonGrid({ people, priority }: { people: Card[]; priority?: boolean }) {
  return (
    <ul className="flex flex-wrap justify-center gap-5">
      {people.map((p, i) => <li key={p.id} className="reveal w-full sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-3.75rem)/4)]"><PersonCard person={p} priority={priority && i < 2} /></li>)}
    </ul>
  );
}
