import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import { JsonLd } from "@/components/json-ld";
import { PersonGrid } from "@/components/person-card";
import { Portrait } from "@/components/portrait";
import { Share } from "@/components/share";
import { StoryCard } from "@/components/story-card";
import { site } from "@/data/site";
import { ageAt, formatDate, lifespan, today, yearOf } from "@/lib/dates";
import { countryName, professionName } from "@/lib/labels";
import { listCountries, relatedPeople, storiesAbout } from "@/lib/repo";
import type { Person, Position } from "@/lib/types";

export const profileMetadata = (p: Person): Metadata => ({
  title: `${p.name}, ${p.role.charAt(0).toLowerCase()}${p.role.slice(1)}`, description: p.summary, alternates: { canonical: `/${p.slug}` },
  openGraph: { type: "profile", title: p.name, description: p.summary, images: p.portrait ? [{ url: p.portrait.src, width: p.portrait.width, height: p.portrait.height, alt: `Portrait of ${p.name}` }] : [] },
});

function Section({ id, title, children, wide = false }: { id: string; title: string; children: ReactNode; wide?: boolean }) {
  return (
    <section id={id} className={`mx-auto px-5 py-12 md:py-16 ${wide ? "max-w-[1120px]" : "max-w-[calc(66ch+40px)]"}`}>
      <h2 className="display reveal mb-10 text-center text-[clamp(2.6rem,5.5vw,4.25rem)]">{title}</h2>
      {children}
    </section>
  );
}

function Lifeline({ person: p }: { person: Person }) {
  const from = yearOf(p.born), to = p.died ? yearOf(p.died) : new Date().getFullYear();
  const at = (d: string) => ((yearOf(d) - from) / (to - from || 1)) * 100;
  return (
    <div aria-hidden="true" className="flex items-center gap-4 text-gold">
      <span>{from}</span>
      <span className="relative h-5 flex-1">
        <span className="draw absolute inset-x-0 top-[calc(50%-1px)] h-0.5 bg-gold [--delay:.4s]" />
        <span className="absolute left-0 top-1/2 size-3.5 -translate-y-1/2 rounded-full bg-gold" />
        {p.timeline.filter((e) => yearOf(e.date) > from && yearOf(e.date) < to).map((e) => <span key={e.title} className="absolute top-1/2 h-5 w-0.5 -translate-y-1/2 bg-gold" style={{ left: `${at(e.date)}%` }} />)}
        <span className="absolute right-0 top-1/2 size-3.5 -translate-y-1/2 rounded-full border-2 border-gold bg-navy" />
      </span>
      <span>{p.died ? to : "Today"}</span>
    </div>
  );
}

const card = "reveal glass rounded-2xl p-6 text-center";

const Positions = ({ title, list }: { title: string; list: Position[] }) => list.length > 0 && (
  <div className="mb-10 last:mb-0">
    <h3 className="mb-4 text-center text-lg font-semibold text-gold">{title}</h3>
    <ul className="flex flex-wrap justify-center gap-4">{list.map((o) => (
      <li key={o.office + o.start} className={`${card} w-full sm:w-[340px]`}>
        <span className="display block text-2xl text-gold">{yearOf(o.start)}–{o.end ? yearOf(o.end) : "present"}</span>
        <b className="mt-2 block text-lg leading-snug">{o.office}</b>
        <span className="mt-1 block text-[15px] text-mist">{[o.jurisdiction, o.party].filter(Boolean).join(", ")}</span>
      </li>
    ))}</ul>
  </div>
);

export async function ProfilePage({ person: p }: { person: Person }) {
  const [related, stories, countries] = await Promise.all([relatedPeople(p), storiesAbout(p.slug), listCountries()]);
  const age = ageAt(p.born, p.died ?? today());
  const byMedium = Object.groupBy(p.works, (x) => x.medium);
  const menu = [
    ["biography", "Biography", p.biography.length], ["timeline", "Timeline", p.timeline.length], ["positions", "Positions", p.positions.length],
    ["work", "Work", p.works.length], ["honours", "Honours", p.honours.length], ["sources", "Sources", p.sources.length],
  ].filter((m) => m[2]) as [string, string, number][];

  const facts: [string, ReactNode][] = [
    ["Born", <>{formatDate(p.born)}<br />{p.birthplace}</>],
    ...(p.died ? [["Died", <>{formatDate(p.died)}{age !== null && `, aged ${age}`}</>] as [string, ReactNode]] : age !== null ? [["Age", String(age)] as [string, ReactNode]] : []),
    ["Professions", p.professions.map((s, i) => <span key={s}>{i > 0 && ", "}<Link className="link" href={`/professions/${s}`}>{professionName(s)}</Link></span>)],
    ["Associated with", p.countries.map((c, i) => <span key={c}>{i > 0 && ", "}<Link className="link" href={`/countries/${countries.find((x) => x.code === c)?.slug}`}>{countryName(c)}</Link></span>)],
    ...(p.aliases.length ? [["Also known as", p.aliases.join("; ")] as [string, ReactNode]] : []),
  ];

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Person", name: p.name, alternateName: [...p.aliases, ...(p.localName ? [p.localName.text] : [])], description: p.summary, birthDate: p.born, deathDate: p.died, jobTitle: p.role, url: `${site.url}/${p.slug}`, image: p.portrait ? `${site.url}${p.portrait.src}` : undefined, award: p.honours.map((h) => h.title) }} />
      <header className="relative isolate overflow-hidden text-center">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          {p.portrait && <Image src={p.portrait.src} alt="" fill sizes="64px" unoptimized={p.portrait.src.startsWith("/api/")} className="scale-125 object-cover opacity-40 blur-3xl" />}
          <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_30%,rgb(217_191_138/0.18),transparent),linear-gradient(to_bottom,rgb(7_15_34/0.5),#070f22_88%)]" />
        </div>
        <div className="wrap pt-[100px]">
          <ViewTransition name={`portrait-${p.slug}`} share="portrait" default="none">
            <div className="mx-auto w-[min(82vw,54svh,480px)] overflow-hidden rounded-3xl [mask-image:linear-gradient(to_bottom,#000_55%,transparent_98%)]"><Portrait src={p.portrait?.src ?? null} name={p.name} focal={p.focal} priority sizes="480px" /></div>
          </ViewTransition>
          <div className="relative -mt-24 md:-mt-32">
            <h1 className="display enter text-[clamp(3.2rem,10vw,9rem)] [text-shadow:0_4px_50px_rgb(7_15_34/0.95)]">{p.name}</h1>
            {p.localName && <p lang={p.localName.lang} dir="auto" className="mt-2 text-[clamp(1.4rem,2.6vw,2.1rem)] text-gold">{p.localName.text}</p>}
            <p className="mt-4 text-xl font-semibold">{p.role}, {lifespan(p).toLowerCase()}</p>
            <p className="mx-auto mb-8 mt-4 max-w-2xl text-lg text-ivory/85">{p.summary}</p>
            <Share title={`${p.name} on WorldBiograph`} />
          </div>
        </div>
        <div className="wrap max-w-5xl pb-10 pt-12"><Lifeline person={p} /></div>
      </header>

      <nav aria-label="On this page" className="sticky top-[86px] z-30 px-4">
        <ul className="mx-auto flex w-fit max-w-full overflow-x-auto border border-white/15 bg-panel/95 rounded-full px-2 shadow-[0_16px_40px_-16px_rgb(0_0_0/0.8)]">{menu.map(([id, label]) => <li key={id} className="shrink-0"><a href={`#${id}`} className="flex min-h-12 items-center rounded-full px-4 font-semibold transition-colors hover:text-gold">{label}</a></li>)}</ul>
      </nav>

      <section aria-labelledby="facts" className="wrap max-w-[1120px] pt-12 text-center">
        <h2 id="facts" className="sr-only">Quick facts</h2>
        <dl className="flex flex-wrap justify-center gap-4">{facts.map(([k, v]) => <div key={k} className={`${card} flex-1 basis-[140px] sm:max-w-[320px] sm:basis-[180px]`}><dt className="text-[15px] text-gold">{k}</dt><dd className="mt-1 text-lg font-semibold leading-snug">{v}</dd></div>)}</dl>
        <p className="mt-6 text-[15px] text-mist">{p.applied ? `Submitted by application and approved ${formatDate(p.updated)}.` : `Prepared ${formatDate(p.updated)}. Sample profile, not yet reviewed by an editor.`} <Link href={`/corrections?profile=${p.slug}`} className="link font-semibold text-ivory">Suggest a correction</Link></p>
      </section>

      <Section id="biography" title="Biography">
        {p.biography.map((b) => <div key={b.heading} className="mb-12 last:mb-0"><h3 className="display mb-4 text-center text-[1.9rem] text-gold">{b.heading}</h3>{b.text.map((t) => <p key={t} className="mb-5 text-[1.16rem] leading-[1.75] text-ivory/90">{t}</p>)}</div>)}
      </Section>
      {p.timeline.length > 0 && (
        <Section id="timeline" title="Timeline" wide>
          <ol className="relative">
            <span aria-hidden="true" className="reveal-spine absolute inset-y-2 left-[7px] w-0.5 bg-gold sm:left-[calc(50%-1px)]" />
            {p.timeline.map((e, i) => (
              <li key={e.title} className={`relative pb-9 pl-10 last:pb-0 sm:w-1/2 sm:pb-0 ${i % 2 ? "sm:ml-auto sm:pl-14" : "sm:pl-0 sm:pr-14 sm:text-right"}`}>
                <span aria-hidden="true" className={`reveal-pop absolute left-0 top-3.5 size-4 rounded-full border-4 border-navy bg-gold ring-2 ring-gold ${i % 2 ? "sm:-left-2" : "sm:left-auto sm:-right-2"}`} />
                <div className="reveal"><time dateTime={e.date} className="block"><b className="display block text-[2.6rem] font-medium text-gold">{yearOf(e.date)}</b>{e.date.length > 4 && <span className="text-[15px] text-mist">{formatDate(e.date)}</span>}</time><p className="text-xl font-semibold leading-snug">{e.title}</p></div>
              </li>
            ))}
          </ol>
        </Section>
      )}
      {p.positions.length > 0 && (
        <Section id="positions" title="Positions" wide>
          <Positions title="Current" list={p.positions.filter((o) => !o.end)} />
          <Positions title="Past" list={p.positions.filter((o) => o.end)} />
        </Section>
      )}
      {p.works.length > 0 && (
        <Section id="work" title="Work" wide>
          {Object.entries(byMedium).map(([medium, list]) => (
            <div key={medium} className="mb-10 last:mb-0">
              <h3 className="mb-4 text-center text-lg font-semibold text-gold">{medium}</h3>
              <ul className="flex flex-wrap justify-center gap-4">{list!.map((x) => <li key={x.title} className={`${card} w-full sm:w-[240px]`}><span className="text-gold">{x.year}</span><cite className="display mt-1 block text-[1.6rem] not-italic">{x.title}</cite><span className="mt-2 block text-[15px] text-mist">{x.role}</span></li>)}</ul>
            </div>
          ))}
        </Section>
      )}
      {p.honours.length > 0 && (
        <Section id="honours" title="Honours" wide>
          <ul className="flex flex-wrap justify-center gap-4">{p.honours.map((h) => <li key={h.title} className="reveal w-full rounded-2xl bg-[linear-gradient(120deg,#f0e0b9,#d9bf8a_55%,#c09c58)] p-6 text-center text-navy sm:w-[260px]"><span className="display block text-4xl">{h.year}</span><b className="mt-2 block text-lg leading-snug">{h.title}</b></li>)}</ul>
        </Section>
      )}
      {p.sources.length > 0 && (
              <Section id="sources" title="Sources">
                <ol className="list-inside list-decimal space-y-3 text-center">{p.sources.map((s) => <li key={s.url}><a href={s.url} rel="noopener" className="link font-semibold">{s.title}</a>, {s.publisher}. <span className="text-mist">Accessed {formatDate(s.accessed)}.</span></li>)}</ol>
                {p.portrait && <p className="mt-6 text-center text-[15px] text-mist">Portrait: {p.portrait.artist}, {p.portrait.page && <><a className="link" href={p.portrait.page} rel="noopener">Wikimedia Commons</a>, </>}{p.portrait.licenseUrl ? <a className="link" href={p.portrait.licenseUrl} rel="license noopener">{p.portrait.license}</a> : p.portrait.license}. Cropped and converted to a single tone.</p>}
              </Section>
            )}


      {stories.length > 0 && <section className="wrap py-14 md:py-20"><h2 className="display reveal mx-auto mb-12 max-w-3xl text-center text-[clamp(2.4rem,5vw,4rem)]">Stories featuring {p.name}</h2><div className="flex flex-wrap justify-center gap-5 [&>*]:h-auto [&>*]:w-full lg:[&>*]:w-[calc((100%-2.5rem)/3)]">{stories.map((s) => <StoryCard key={s.slug} story={s} />)}</div></section>}
      {related.length > 0 && <section><div className="wrap py-14 md:py-20"><h2 className="display reveal mb-12 text-center text-[clamp(2.4rem,5vw,4rem)]">Related people</h2><PersonGrid people={related} /></div></section>}
    </>
  );
}
