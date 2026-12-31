import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { HeroStage } from "@/components/hero-stage";
import { Lifelines } from "@/components/lifelines";
import { PersonGrid } from "@/components/person-card";
import { Portrait } from "@/components/portrait";
import { StoryCard } from "@/components/story-card";
import { featuredSlugs, homeBlocks, type BlockType } from "@/data/site";
import { allCards, cardsBySlug, listCollections, listCountries, listPeople, listProfessions, listStories } from "@/lib/repo";
import { parseQuery } from "@/lib/search";

const H2 = "display reveal text-center text-[clamp(2.7rem,6.4vw,5.25rem)]";
const more = "btn glass mt-10 hover:border-gold hover:text-gold";

async function Collections() {
  const collections = await listCollections();
  const fan = ["-rotate-12 -translate-x-[44%] group-hover:-translate-x-[62%] group-hover:-rotate-[16deg]", "rotate-12 translate-x-[44%] group-hover:translate-x-[62%] group-hover:rotate-[16deg]", "z-10 group-hover:-translate-y-3"];
  return (
    <section className="wrap overflow-x-clip py-16 md:py-24">
      <h2 className={H2}>Lives that belong together</h2>
      <ul className="mt-14 grid gap-x-6 gap-y-16 lg:grid-cols-3">
        {await Promise.all(collections.map(async (c) => {
          const [first, second, third] = await cardsBySlug(c.people);
          return (
            <li key={c.slug} className="reveal group relative text-center">
              <div className="relative mx-auto h-64 w-48">
                {[second, third, first].map((p, i) => p && (
                  <div key={p.id} className={`absolute inset-0 origin-bottom overflow-hidden rounded-2xl shadow-[0_20px_50px_-10px_rgb(0_0_0/0.8)] ring-1 ring-white/15 transition-transform duration-700 ease-[cubic-bezier(0.25,0.8,0.2,1)] ${fan[i]}`}>
                    <Portrait src={p.thumbnail} name={p.name} focal={p.focal} decorative sizes="220px" className="h-full" />
                  </div>
                ))}
              </div>
              <h3 className="display mt-10 text-[2.3rem]"><Link href={`/collections/${c.slug}`} className="after:absolute after:inset-0 group-hover:text-gold">{c.title}</Link></h3>
              <p className="mx-auto mt-3 max-w-sm text-ivory/85">{c.intro}</p>
              <p className="mt-2 text-[15px] text-mist">{c.people.length} people</p>
            </li>
          );
        }))}
      </ul>
    </section>
  );
}

async function Professions() {
  const terms = await Promise.all((await listProfessions()).map(async (t) => ({ ...t, ...(await listPeople(parseQuery({ profession: t.slug }))) })));
  // The fullest professions get picture tiles, each with a different face.
  const used = new Set<string>();
  const tiles = [...terms].sort((a, b) => b.total - a.total).slice(0, 6).map((t, i) => {
    const wide = i === 0 || i === 5;
    const fresh = t.items.filter((p) => p.thumbnail && !used.has(p.id));
    const faces = [...fresh, ...t.items.filter((p) => !fresh.includes(p))].slice(0, wide ? 3 : 1);
    faces.forEach((p) => used.add(p.id));
    return { ...t, wide, faces };
  });
  const rest = terms.filter((t) => !tiles.some((x) => x.slug === t.slug));
  return (
    <section className="wrap py-16 text-center md:py-24">
      <h2 className={H2}>What did they do?</h2>
      <ul className="mt-14 grid auto-rows-[230px] grid-cols-2 gap-4 md:auto-rows-[290px] md:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.slug} className={`reveal group relative overflow-hidden rounded-2xl ring-1 ring-white/10 transition-shadow duration-500 hover:ring-gold ${t.wide ? "col-span-2" : ""}`}>
            <div className="flex h-full">{t.faces.map((p) => <Portrait key={p.id} src={p.thumbnail} name={p.name} focal={p.focal} decorative sizes="(min-width:768px) 310px, 46vw" className="h-full min-w-0 flex-1" />)}</div>
            <div className="absolute inset-0 flex flex-col items-center justify-end bg-linear-to-t from-navy via-navy/45 to-navy/10 p-5 transition-colors duration-500 group-hover:via-navy/20">
              <h3 className="display text-[clamp(1.7rem,3.6vw,3rem)]"><Link href={`/professions/${t.slug}`} className="after:absolute after:inset-0 group-hover:text-gold">{t.plural}</Link></h3>
              <p className="text-ivory/85">{t.total} people</p>
            </div>
          </li>
        ))}
      </ul>
      <ul className="mt-8 flex flex-wrap justify-center gap-3">
        {rest.map((t) => <li key={t.slug}><Link href={`/professions/${t.slug}`} className="glass flex min-h-12 items-center gap-2.5 rounded-full px-5 font-semibold transition-colors duration-300 hover:border-gold hover:text-gold">{t.plural}<span className="font-normal text-mist">{t.total}</span></Link></li>)}
      </ul>
    </section>
  );
}

async function Recent() {
  const { items } = await listPeople(parseQuery({ sort: "updated" }));
  // People in the collections above are already on the page.
  const above = new Set([...featuredSlugs, ...(await listCollections()).flatMap((c) => c.people)]);
  const shown = [...items.filter((p) => !above.has(p.slug)), ...items.filter((p) => above.has(p.slug))].slice(0, 4);
  return (
    <section className="wrap py-16 text-center md:py-24">
      <h2 className={`${H2} mb-14`}>Recently updated</h2>
      <PersonGrid people={shown} />
      <Link href="/people?sort=updated" className={more}>See everyone</Link>
    </section>
  );
}

async function Countries() {
  const [terms, { facets }] = await Promise.all([listCountries(), listPeople(parseQuery({}))]);
  return (
    <section className="relative isolate py-16 text-center md:py-24">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_50%_50%,rgb(217_191_138/0.13),transparent)]" />
      <div className="wrap">
        <h2 className={H2}>Where in the world?</h2>
        <ul className="mx-auto mt-12 flex max-w-5xl flex-wrap items-baseline justify-center gap-x-9 gap-y-3">
          {terms.map((t) => {
            const n = facets.country[t.code] ?? 0;
            return <li key={t.code} className="reveal"><Link href={`/countries/${t.slug}`} className="display inline-flex items-start transition-colors duration-300 hover:text-gold" style={{ fontSize: `clamp(1.6rem, ${2.4 + Math.min(n, 8) * 0.45}vw, ${2.2 + Math.min(n, 8) * 0.38}rem)` }}>{t.name}<span className="ml-1.5 mt-[0.2em] font-sans text-[15px] tracking-normal text-mist">{n}</span></Link></li>;
          })}
        </ul>
      </div>
    </section>
  );
}

async function Stories() {
  return (
    <section className="wrap py-16 text-center md:py-24">
      <h2 className={`${H2} mb-14`}>Stories</h2>
      <div className="grid gap-5 lg:grid-cols-3">{(await listStories()).slice(0, 3).map((s) => <StoryCard key={s.slug} story={s} />)}</div>
      <Link href="/stories" className={more}>All stories</Link>
    </section>
  );
}

export default async function Home() {
  const [cards, featured] = await Promise.all([allCards(), cardsBySlug(featuredSlugs)]);
  const blocks: Record<BlockType, ReactNode> = {
    lifelines: <div className="py-6 md:py-10"><Lifelines people={cards} now={new Date().getFullYear()} /></div>,
    collections: <Collections />, professions: <Professions />, recent: <Recent />,
    countries: <Countries />, stories: <Stories />,
  };
  return (
    <>
      <HeroStage people={featured} />
      {homeBlocks.filter((b) => b.visible).map((b) => <Fragment key={b.type}>{blocks[b.type]}</Fragment>)}
    </>
  );
}
