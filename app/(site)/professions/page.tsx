import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/page-heading";
import { Portrait } from "@/components/portrait";
import { listProfessions, listPeople } from "@/lib/repo";
import { parseQuery } from "@/lib/search";

export const metadata: Metadata = { title: "Professions", description: "Browse profiles by profession.", alternates: { canonical: "/professions" } };

export default async function Professions() {
  const terms = await Promise.all((await listProfessions()).map(async (t) => ({ ...t, ...(await listPeople(parseQuery({ profession: t.slug }))) })));
  return (
    <>
      <PageHead title="Professions">A person can appear under every profession they worked in.</PageHead>
      <ul className="wrap flex flex-wrap justify-center gap-5 py-8 md:py-12">
        {terms.map((t) => (
          <li key={t.slug} className="reveal group relative h-[300px] w-full overflow-hidden rounded-2xl text-center ring-1 ring-white/10 transition-[transform,box-shadow] duration-500 hover:-translate-y-2 hover:ring-gold sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]">
            <div className="flex h-full">{t.items.slice(0, 3).map((p) => <Portrait key={p.id} src={p.thumbnail} name={p.name} focal={p.focal} decorative sizes="(min-width:1024px) 420px, 92vw" className="h-full min-w-0 flex-1" />)}</div>
            <div className="absolute inset-0 flex flex-col items-center justify-end bg-linear-to-t from-navy via-navy/50 to-navy/5 p-6">
              <h2 className="display text-[2.5rem]"><Link href={`/professions/${t.slug}`} className="after:absolute after:inset-0 group-hover:text-gold">{t.plural}</Link></h2>
              <p className="mt-1 text-ivory/85">{t.total} {t.total === 1 ? "person" : "people"}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
