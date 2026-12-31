import type { Metadata } from "next";
import { PageHead } from "@/components/page-heading";
import { StoryCard } from "@/components/story-card";
import { listStories } from "@/lib/repo";

export const metadata: Metadata = { title: "Stories", description: "Articles about the people on WorldBiograph and how their records are put together.", alternates: { canonical: "/stories" } };

export default async function Stories() {
  return (
    <>
      <PageHead title="Stories">Where lives cross, and how the record of them is put together.</PageHead>
      <div className="wrap grid gap-5 py-12 md:py-16 lg:grid-cols-3">{(await listStories()).map((s) => <StoryCard key={s.slug} story={s} />)}</div>
    </>
  );
}
