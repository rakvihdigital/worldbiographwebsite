import { readPhoto } from "@/lib/applications";

export async function GET(_: Request, { params }: RouteContext<"/api/v1/photos/[id]">) {
  const photo = await readPhoto((await params).id);
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(photo), { headers: { "Content-Type": "image/webp", "Cache-Control": "no-store" } });
}
