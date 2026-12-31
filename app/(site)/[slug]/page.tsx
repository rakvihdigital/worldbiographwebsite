import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProfilePage, profileMetadata } from "@/components/profile-page";
import { TextPage } from "@/components/text-page";
import { pages } from "@/data/site";
import { allCards, getPerson } from "@/lib/repo";

// Profiles sit at the top level: /virat-kohli. Policy pages share the level and win any clash.
export const revalidate = 86400; // ages of living people change
export const generateStaticParams = async () => [...Object.keys(pages), ...(await allCards()).map((p) => p.slug)].map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (Object.hasOwn(pages, slug)) return { title: pages[slug].title, description: pages[slug].intro, alternates: { canonical: `/${slug}` } };
  return profileMetadata((await getPerson(slug)) ?? notFound());
}

export default async function Page({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  if (Object.hasOwn(pages, slug)) return <TextPage page={slug} />;
  return <ProfilePage person={(await getPerson(slug)) ?? notFound()} />;
}
