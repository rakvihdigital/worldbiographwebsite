import { PHOTO_MAX_MB, TEXT_FIELDS, validateApplication, type ApplicationInput } from "@/lib/application-rules";
import { addApplication, storeReady, UnreadablePhoto } from "@/lib/applications";
import { problem } from "@/lib/http";

export async function POST(req: Request) {
  if (Number(req.headers.get("content-length") ?? 0) > (PHOTO_MAX_MB + 1) * 1024 * 1024) return problem(413, "too_large", `Use an image under ${PHOTO_MAX_MB} MB.`);
  const form = await req.formData().catch(() => null);
  if (!form) return problem(400, "invalid_form", "Send the application as form data.");

  const input = Object.fromEntries(TEXT_FIELDS.map((k) => [k, String(form.get(k) ?? "").trim()])) as unknown as ApplicationInput;
  input.professions = [...new Set(form.getAll("professions").map(String))];
  const file = form.get("photo");
  const photo = file instanceof File && file.size ? file : null;

  const errors = validateApplication(input, photo);
  if (Object.keys(errors).length) return problem(422, "invalid_fields", "Check the highlighted fields.", errors);
  if (form.get("website")) return problem(422, "rejected", "This application could not be accepted."); // honeypot
  if (!storeReady()) return problem(503, "not_connected", "Applications are not open on this site yet. Nothing you entered was saved or sent.");

  try {
    const reference = await addApplication(input, photo && Buffer.from(await photo.arrayBuffer()));
    return Response.json({ reference }, { status: 202 });
  } catch (e) {
    if (e instanceof UnreadablePhoto) return problem(422, "invalid_fields", "Check the highlighted fields.", { photo: "That image could not be read. Try saving it again as a JPG." });
    throw e;
  }
}
