import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/page-heading";
import { PeopleBrowser } from "@/components/people-browser";
import { listCountries } from "@/lib/repo";
import { parseQuery } from "@/lib/search";

const find = async (slug: string) => (await listCountries()).find((t) => t.slug === slug) ?? notFound();

export async function generateMetadata({ params }: PageProps<"/countries/[slug]">): Promise<Metadata> {
  const term = await find((await params).slug);
  return { title: term.name, description: term.intro, alternates: { canonical: `/countries/${term.slug}` } };
}

export default async function Page({ params, searchParams }: PageProps<"/countries/[slug]">) {
  const term = await find((await params).slug);
  const query = parseQuery(await searchParams);
  return (
    <>
      <PageHead title={term.name} crumb={<Link href="/countries" className="hover:underline">Countries</Link>}>{term.intro}</PageHead>
      <PeopleBrowser query={{ ...query, country: [...new Set([term.code, ...query.country])] }} />
    </>
  );
}
