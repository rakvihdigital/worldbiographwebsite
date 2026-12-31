import type { Metadata } from "next";
import { ApplicationQueue } from "@/components/admin/application-queue";
import { Title } from "@/components/admin/shell";
import { listApplications } from "@/lib/applications";
import { countryName, professionName } from "@/lib/labels";
import { allCards } from "@/lib/repo";
import { fold } from "@/lib/search";

export const metadata: Metadata = { title: "Applications" };

export default async function Applications() {
  const [applications, live] = await Promise.all([listApplications(), allCards()]);
  const items = applications.map((a) => ({
    ...a, professionNames: a.professions.map(professionName).join(", "), countryLabel: countryName(a.country),
    duplicates: live.filter((p) => p.id !== `app-${a.id}` && fold(p.name) === fold(a.name)).map(({ name, slug, born }) => ({ name, slug, born })),
  }));
  return <><Title>Applications</Title><ApplicationQueue items={items} /></>;
}
