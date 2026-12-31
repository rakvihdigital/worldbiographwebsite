import type { Metadata } from "next";
import { PeopleTable } from "@/components/admin/people-table";
import { Title } from "@/components/admin/shell";
import { people } from "@/data/people";

export const metadata: Metadata = { title: "People" };

export default async function AdminPeople({ searchParams }: PageProps<"/admin/people">) {
  const { state } = await searchParams;
  return (
    <>
      <Title action={<div className="flex gap-3"><button type="button" disabled className="btn border border-navy">Import CSV</button><button type="button" disabled className="btn bg-navy text-ivory">New profile</button></div>}>People</Title>
      <PeopleTable initialState={typeof state === "string" ? state : ""} people={people.map(({ id, slug, name, aliases, professions }) => ({ id, slug, name, aliases, professions }))} />
    </>
  );
}
