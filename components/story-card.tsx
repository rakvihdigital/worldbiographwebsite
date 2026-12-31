import Link from "next/link";
import { cardsBySlug } from "@/lib/repo";
import { formatDate } from "@/lib/dates";
import type { Story } from "@/lib/types";
import { Portrait } from "./portrait";

/** 16:9 cover made from the portraits of the people in the story. */
export async function StoryCover({ story, priority }: { story: Story; priority?: boolean }) {
  const people = (await cardsBySlug(story.people)).slice(0, 4);
  return (
    <div className="flex aspect-video overflow-hidden">
      {people.map((p) => <Portrait key={p.id} src={p.thumbnail} name={p.name} focal={p.focal} decorative priority={priority} sizes="(min-width:1024px) 320px, 50vw" className="h-full min-w-0 flex-1" />)}
    </div>
  );
}

export function StoryCard({ story }: { story: Story }) {
  return (
    <article className="reveal group relative flex h-full flex-col overflow-hidden rounded-2xl bg-panel text-center ring-1 ring-white/10 transition-[transform,box-shadow] duration-500 hover:-translate-y-2 hover:ring-gold">
      <div className="relative"><StoryCover story={story} /><div className="absolute inset-0 bg-linear-to-t from-panel to-transparent to-55%" /></div>
      <div className="flex flex-1 flex-col px-6 pb-8 pt-3">
        <h3 className="display text-[1.85rem]"><Link href={`/stories/${story.slug}`} className="after:absolute after:inset-0 group-hover:text-gold">{story.title}</Link></h3>
        <p className="mb-5 mt-3 text-ivory/85">{story.dek}</p>
        <p className="mt-auto text-[15px] text-mist">{story.author}, <time dateTime={story.published}>{formatDate(story.published)}</time></p>
      </div>
    </article>
  );
}
