import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Editor } from "@/components/admin/editor";
import { people } from "@/data/people";

export const metadata: Metadata = { title: "Edit profile" };

export default async function EditPerson({ params }: PageProps<"/admin/people/[id]">) {
  const { id } = await params;
  return <Editor person={people.find((p) => p.id === id) ?? notFound()} />;
}
