import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { Backdrop } from "@/components/page-heading";
import { PersonGrid } from "@/components/person-card";
import { StoryCard, StoryCover } from "@/components/story-card";
import { site } from "@/data/site";
import { formatDate } from "@/lib/dates";
import { cardsBySlug, getStory, listStories } from "@/lib/repo";

export const generateStaticParams = async () => (await listStories()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/stories/[slug]">): Promise<Metadata> {
  const s = (await getStory((await params).slug)) ?? notFound();
  return { title: s.title, description: s.dek, alternates: { canonical: `/stories/${s.slug}` }, openGraph: { type: "article", title: s.title, description: s.dek, publishedTime: s.published } };
}

export default async function StoryPage({ params }: PageProps<"/stories/[slug]">) {
  const s = (await getStory((await params).slug)) ?? notFound();
  const people = await cardsBySlug(s.people);
  const more = (await listStories()).filter((x) => x.slug !== s.slug).slice(0, 3);
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: s.title, description: s.dek, datePublished: s.published, author: { "@type": "Organization", name: s.author }, mainEntityOfPage: `${site.url}/stories/${s.slug}` }} />
      <article>
        <header className="relative isolate overflow-hidden">
          <Backdrop />
          <div className="wrap pb-12 pt-32 text-center md:pt-40">
            <Link href="/stories" className="font-semibold text-gold hover:underline">All stories</Link>
            <h1 className="display enter mx-auto mt-4 max-w-5xl text-[clamp(2.8rem,7.4vw,6.5rem)]">{s.title}</h1>
            <p className="mx-auto mt-6 max-w-2xl text-xl text-ivory/90">{s.dek}</p>
            <p className="mt-6 text-mist">{s.author}, <time dateTime={s.published}>{formatDate(s.published)}</time></p>
          </div>
        </header>
        <figure className="wrap">
          <div className="overflow-hidden rounded-3xl"><StoryCover story={s} priority /></div>
          <figcaption className="mt-3 text-center text-[15px] text-mist">{people.map((p) => p.name).join(", ")}. Image credits are on each profile.</figcaption>
        </figure>
        <div className="mx-auto max-w-[66ch] px-5 py-12 text-[1.16rem] leading-[1.75] md:py-16">
          {s.body.map((b, i) => (
            <section key={i} className="reveal mb-10">
              {b.heading && <h2 className="display mb-4 text-center text-[2rem] text-gold">{b.heading}</h2>}
              {b.text.map((t) => <p key={t} className="mb-5">{t}</p>)}
            </section>
          ))}
        </div>
      </article>
      <section><div className="wrap py-14 md:py-20"><h2 className="display reveal mb-12 text-center text-[clamp(2.4rem,5vw,4rem)]">People in this story</h2><PersonGrid people={people} /></div></section>
      <section className="wrap py-14 md:py-20"><h2 className="display reveal mb-12 text-center text-[clamp(2.4rem,5vw,4rem)]">More stories</h2><div className="mx-auto grid max-w-4xl gap-5 lg:grid-cols-2">{more.map((x) => <StoryCard key={x.slug} story={x} />)}</div></section>
    </>
  );
}
