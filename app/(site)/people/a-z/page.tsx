import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/page-heading";
import { lifespan } from "@/lib/dates";
import { allCards } from "@/lib/repo";
import { fold } from "@/lib/search";

export const metadata: Metadata = { title: "A to Z of people", description: "Every profile, in alphabetical order.", alternates: { canonical: "/people/a-z" } };
const ALPHABET = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

export default async function AtoZ() {
  const people = (await allCards()).sort((a, b) => a.name.localeCompare(b.name, "en"));
  const groups = Object.groupBy(people, (p) => fold(p.name)[0].toUpperCase());
  return (
    <>
      <PageHead title="A to Z">Listed by the name each person is best known by.</PageHead>
      <div className="wrap py-10 md:py-14">
        <nav aria-label="Letters" className="flex flex-wrap justify-center gap-1">
          {ALPHABET.map((l) => groups[l]
            ? <a key={l} href={`#${l}`} className="grid size-10 place-items-center rounded-full bg-gold font-semibold text-navy hover:bg-gold-2">{l}</a>
            : <span key={l} aria-hidden="true" className="grid size-10 place-items-center text-mist">{l}</span>)}
        </nav>
        {Object.entries(groups).map(([letter, list]) => (
          <section key={letter} id={letter} className="reveal mx-auto mt-10 max-w-3xl border-t border-white/15 pt-8 text-center">
            <h2 className="display text-7xl text-gold">{letter}</h2>
            <ul className="mt-3 flex flex-wrap justify-center gap-x-12">
              {list!.map((p) => <li key={p.id} className="py-2"><Link className="link text-lg font-semibold" href={`/${p.slug}`}>{p.name}</Link><span className="block text-[15px] text-mist">{p.role}, {lifespan(p).toLowerCase()}</span></li>)}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
