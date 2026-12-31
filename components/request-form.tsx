"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { REQUEST_TYPES, validateRequest, type RequestInput } from "@/lib/requests";

export function RequestForm({ type = "correction", profile = "" }: { type?: string; profile?: string }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{ kind: "idle" | "sending" | "done" | "failed"; text?: string }>({ kind: "idle" });
  const form = useRef<HTMLFormElement>(null);

  const showErrors = (e: Record<string, string>) => {
    setErrors(e);
    (form.current?.elements.namedItem(Object.keys(e)[0]) as HTMLElement | null)?.focus();
  };

  async function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const data = Object.fromEntries(new FormData(ev.currentTarget)) as RequestInput & { website: string };
    const found = validateRequest(data);
    if (Object.keys(found).length) return showErrors(found);
    setErrors({});
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/v1/requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const body = await res.json();
      if (res.status === 202) return setStatus({ kind: "done", text: body.reference });
      if (Object.keys(body.fieldErrors ?? {}).length) showErrors(body.fieldErrors);
      setStatus({ kind: "failed", text: body.message });
    } catch {
      setStatus({ kind: "failed", text: "The connection dropped. Your message is still here, so you can send it again." });
    }
  }

  if (status.kind === "done")
    return <div role="status" className="bg-panel p-8"><h2 className="display text-3xl">Request received</h2><p className="mt-3">Your reference is <b>{status.text}</b>. A reviewer will reply by email.</p></div>;

  const row = (name: string, label: string, hint: string, control: (p: { id: string; name: string; className: string; "aria-invalid": boolean; "aria-describedby": string }) => ReactNode) => (
    <div>
      <label htmlFor={name} className="font-semibold">{label}</label>
      {hint && <p id={`${name}-hint`} className="text-[15px] text-mist">{hint}</p>}
      <div className="mt-1.5">{control({ id: name, name, className: `field ${errors[name] ? "border-2 border-[#ffb3a5]" : ""}`, "aria-invalid": Boolean(errors[name]), "aria-describedby": `${name}-hint ${name}-error` })}</div>
      <p id={`${name}-error`} className="mt-1 text-[15px] font-semibold text-[#ffb3a5]">{errors[name]}</p>
    </div>
  );

  return (
    <form ref={form} onSubmit={submit} noValidate className="space-y-4">
      {row("type", "What is this about?", "", (p) => <select {...p} defaultValue={Object.hasOwn(REQUEST_TYPES, type) ? type : "correction"}>{Object.entries(REQUEST_TYPES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>)}
      {row("profile", "Link to the page", "Not needed for general questions.", (p) => <input {...p} type="url" defaultValue={profile} />)}
      {row("message", "What should change, and why?", "Quote the sentence or date if you can.", (p) => <textarea {...p} rows={6} />)}
      {row("evidence", "Link to evidence (optional)", "An official record, news report or publication.", (p) => <input {...p} type="url" />)}
      {row("email", "Your email", "Only the reviewer handling your request can see it.", (p) => <input {...p} type="email" autoComplete="email" />)}
      <div className="hidden" aria-hidden="true"><label>Leave this empty <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <button disabled={status.kind === "sending"} className="btn bg-gold text-navy hover:bg-gold-2">{status.kind === "sending" ? "Sending…" : "Send request"}</button>
      <p role="alert" className="font-semibold text-[#ffb3a5]">{status.kind === "failed" && status.text}</p>
    </form>
  );
}
