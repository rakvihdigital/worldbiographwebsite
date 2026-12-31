import { problem } from "@/lib/http";
import { validateRequest, type RequestInput } from "@/lib/requests";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") return problem(400, "invalid_json", "Send a JSON object.");
  const text = (k: string) => (typeof body[k] === "string" ? (body[k] as string).trim() : "");
  const input: RequestInput = { type: text("type"), profile: text("profile"), email: text("email"), message: text("message"), evidence: text("evidence") };

  const errors = validateRequest(input);
  if (Object.keys(errors).length) return problem(422, "invalid_fields", "Check the highlighted fields.", errors);
  if (text("website")) return problem(422, "rejected", "This request could not be accepted."); // honeypot

  // When Supabase is connected: rate-limit by IP, insert into public.requests
  // with the service role, queue the email, and return 202 with { reference }.
  // Until then, say plainly that nothing was stored.
  return problem(503, "not_connected", "This preview site cannot receive requests yet. Your message was checked but not saved or sent.");
}
