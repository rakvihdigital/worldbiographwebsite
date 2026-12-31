import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/page-heading";
import { PersonGrid } from "@/components/person-card";
import { cardsBySlug, getCollection, listCollections } from "@/lib/repo";

export const generateStaticParams = async () => (await listCollections()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const c = (await getCollection((await params).slug)) ?? notFound();
  return { title: c.title, description: c.intro, alternates: { canonical: `/collections/${c.slug}` } };
}

export default async function CollectionPage({ params }: PageProps<"/collections/[slug]">) {
  const c = (await getCollection((await params).slug)) ?? notFound();
  return (
    <>
      <PageHead title={c.title}>{c.intro}</PageHead>
      <div className="wrap py-12 md:py-16"><PersonGrid people={await cardsBySlug(c.people)} priority /></div>
    </>
  );
}
