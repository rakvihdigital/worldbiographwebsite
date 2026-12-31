import { problem } from "@/lib/http";
import { getPerson, relatedPeople, storiesAbout } from "@/lib/repo";

export async function GET(_: Request, { params }: RouteContext<"/api/v1/people/[slug]">) {
  const person = await getPerson((await params).slug);
  if (!person) return problem(404, "not_found", "No published profile at this address.");
  const [people, stories] = await Promise.all([relatedPeople(person), storiesAbout(person.slug)]);
  return Response.json({ person, related: { people, stories: stories.map(({ slug, title }) => ({ slug, title })) } });
}
