import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/page-heading";
import { PeopleBrowser } from "@/components/people-browser";
import { listProfessions } from "@/lib/repo";
import { parseQuery } from "@/lib/search";

const find = async (slug: string) => (await listProfessions()).find((t) => t.slug === slug) ?? notFound();

export async function generateMetadata({ params }: PageProps<"/professions/[slug]">): Promise<Metadata> {
  const term = await find((await params).slug);
  return { title: term.plural ?? term.name, description: term.intro, alternates: { canonical: `/professions/${term.slug}` } };
}

export default async function Page({ params, searchParams }: PageProps<"/professions/[slug]">) {
  const term = await find((await params).slug);
  const query = parseQuery(await searchParams);
  return (
    <>
      <PageHead title={term.plural ?? term.name} crumb={<Link href="/professions" className="hover:underline">Professions</Link>}>{term.intro}</PageHead>
      <PeopleBrowser query={{ ...query, profession: [...new Set([term.slug, ...query.profession])] }} />
    </>
  );
}
