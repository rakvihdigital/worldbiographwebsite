import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/page-heading";
import { PeopleBrowser } from "@/components/people-browser";
import { parseQuery } from "@/lib/search";

export const metadata: Metadata = { title: "People", description: "Search and browse every profile by name, profession, country and birth decade.", alternates: { canonical: "/people" } };

export default async function People({ searchParams }: PageProps<"/people">) {
  const query = parseQuery(await searchParams);
  return (
    <>
      {query.q ? <h1 className="sr-only">Search results for {query.q}</h1> : <PageHead title="People">Search by any name a person was known by, or narrow the list with filters. For an alphabetical index, use <Link href="/people/a-z" className="link text-ivory">A to Z</Link>.</PageHead>}
      <PeopleBrowser query={query} />
    </>
  );
}
