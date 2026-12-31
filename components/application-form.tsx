"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { countries, professions } from "@/data/taxonomy";
import { PHOTO_TYPES, TEXT_FIELDS, validateApplication, type ApplicationInput } from "@/lib/application-rules";

type FieldProps = { id: string; name: string; className: string; "aria-invalid": boolean; "aria-describedby": string };

export function ApplicationForm() {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{ kind: "idle" | "sending" | "done" | "failed"; text?: string }>({ kind: "idle" });
  const [summary, setSummary] = useState(0);
  const [preview, setPreview] = useState("");
  const done = useRef<HTMLHeadingElement>(null);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  useEffect(() => { if (status.kind === "done") done.current?.focus(); }, [status.kind]);

  const showErrors = (e: Record<string, string>) => {
    setErrors(e);
    const first = [...(form.current?.querySelectorAll<HTMLElement>("[name]") ?? [])].find((el) => e[el.getAttribute("name")!]);
    first?.focus();
  };

  async function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const data = new FormData(ev.currentTarget);
    const input = Object.fromEntries(TEXT_FIELDS.map((k) => [k, String(data.get(k) ?? "").trim()])) as unknown as ApplicationInput;
    input.professions = data.getAll("professions").map(String);
    const photo = data.get("photo") as File;
    const found = validateApplication(input, photo?.size ? photo : null);
    if (Object.keys(found).length) { setStatus({ kind: "idle" }); return showErrors(found); }
    setErrors({});
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/v1/applications", { method: "POST", body: data });
      const body = await res.json();
      if (res.status === 202) return setStatus({ kind: "done", text: body.reference });
      if (Object.keys(body.fieldErrors ?? {}).length) showErrors(body.fieldErrors);
      setStatus({ kind: "failed", text: body.message });
    } catch {
      setStatus({ kind: "failed", text: "The connection dropped. Everything you wrote is still here, so you can send it again." });
    }
  }

  if (status.kind === "done")
    return (
      <div className="enter rounded-3xl bg-panel p-10 text-center">
        <h2 ref={done} tabIndex={-1} className="display text-4xl outline-none">Application received</h2>
        <p className="mt-4 text-lg">Your reference is <b>{status.text}</b>. Please keep it.</p>
        <p className="mt-2">The profile will appear on the site if our team approves it.</p>
        <Link href="/people" className="btn mt-7 bg-gold text-navy">Browse people</Link>
      </div>
    );

  const field = (name: string, label: string, hint: ReactNode, control: (p: FieldProps) => ReactNode) => (
    <div>
      <label htmlFor={name} className="font-semibold">{label}</label>
      {hint && <p id={`${name}-hint`} className="text-[15px] text-mist">{hint}</p>}
      <div className="mt-1.5">{control({ id: name, name, className: `field ${errors[name] ? "border-2 border-[#ffb3a5]" : ""}`, "aria-invalid": Boolean(errors[name]), "aria-describedby": `${name}-hint ${name}-error` })}</div>
      <Err name={name} />
    </div>
  );
  const Err = ({ name }: { name: string }) => <p id={`${name}-error`} className="mt-1 text-[15px] font-semibold text-[#ffb3a5]">{errors[name]}</p>;
  const group = "reveal space-y-4 border-0";
  const legend = "display mb-5 w-full text-center text-3xl";

  return (
    <form ref={form} onSubmit={submit} noValidate className="space-y-14">
      <fieldset className={group}>
        <legend className={legend}>The person</legend>
        {field("name", "Full name", "As they are publicly known.", (p) => <input {...p} maxLength={100} />)}
        {field("role", "What they do", "For example: Classical dancer and teacher", (p) => <input {...p} maxLength={80} />)}
        <fieldset aria-describedby="professions-error">
          <legend className="font-semibold">Professions</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {professions.map((x) => (
              <label key={x.slug} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-panel px-3.5 transition-colors has-checked:border-gold has-checked:bg-gold has-checked:text-navy has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold">
                <input type="checkbox" name="professions" value={x.slug} className="size-4 accent-navy" />{x.name}
              </label>
            ))}
          </div>
          <Err name="professions" />
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("born", "Born", "1988 or 1988-11-05", (p) => <input {...p} inputMode="numeric" maxLength={10} />)}
          {field("birthplace", "Birthplace", "Town and country", (p) => <input {...p} maxLength={100} />)}
        </div>
        {field("country", "Country they are associated with", "", (p) => <select {...p} defaultValue=""><option value="" disabled>Choose a country</option>{countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select>)}
      </fieldset>

      <fieldset className={group}>
        <legend className={legend}>Their story</legend>
        {field("summary", "Short introduction", `One or two sentences. ${summary} of 300 characters used.`, (p) => <textarea {...p} rows={3} maxLength={300} onChange={(e) => setSummary(e.target.value.length)} />)}
        {field("biography", "Biography", "Education, career, milestones and awards. Leave an empty line between paragraphs.", (p) => <textarea {...p} rows={10} maxLength={6000} />)}
        {field("source", "Link that supports this", "A news article, official page or publication. We cannot approve a profile without one.", (p) => <input {...p} type="url" placeholder="https://" />)}
      </fieldset>

      <fieldset className={group}>
        <legend className={legend}>Photo</legend>
        <div className="flex flex-wrap items-start gap-6">
          {preview && <div className="print enter w-32"><img src={preview} alt="The photo you chose" className="aspect-[4/5] w-full object-cover grayscale" /></div>}
          <div className="min-w-0 flex-1 basis-64">
            {field("photo", "Portrait (optional)", "JPG, PNG or WebP, up to 5 MB. It is shown in a single tone like the rest of the site.", (p) => <input {...p} type="file" accept={PHOTO_TYPES.join(",")} onChange={(e) => setPreview(e.target.files?.[0] ? URL.createObjectURL(e.target.files[0]) : "")} />)}
          </div>
        </div>
        {field("photoCredit", "Photo credit", "Who took or owns the photo. Needed only if you add one.", (p) => <input {...p} maxLength={120} />)}
      </fieldset>

      <fieldset className={group}>
        <legend className={legend}>About you</legend>
        {field("relationship", "This profile is for", "", (p) => <select {...p} defaultValue="self"><option value="self">Me</option><option value="representative">Someone I represent</option></select>)}
        {field("email", "Your email", "Seen by our team only. It is never published.", (p) => <input {...p} type="email" autoComplete="email" />)}
        <div>
          <label className="flex cursor-pointer items-start gap-3"><input type="checkbox" name="consent" value="yes" aria-invalid={Boolean(errors.consent)} aria-describedby="consent-error" className="mt-1 size-5 shrink-0 accent-gold" /><span>These details are true, the person is 18 or older, and I have permission to publish them and the photo.</span></label>
          <Err name="consent" />
        </div>
        <div className="hidden" aria-hidden="true"><label>Leave this empty <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      </fieldset>

      <div className="text-center">
        <button disabled={status.kind === "sending"} className="btn min-h-14 bg-navy px-10 text-lg text-ivory hover:bg-navy-3">{status.kind === "sending" ? "Sending…" : "Send application"}</button>
        <p role="alert" className="mt-4 font-semibold text-[#ffb3a5]">{status.kind === "failed" ? status.text : Object.keys(errors).length > 0 && `${Object.keys(errors).length === 1 ? "One answer needs" : `${Object.keys(errors).length} answers need`} attention above.`}</p>
      </div>
    </form>
  );
}
