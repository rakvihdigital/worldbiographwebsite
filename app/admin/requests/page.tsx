"use client";

import { useState } from "react";
import { Status, Title, useRole } from "@/components/admin/shell";
import { requests } from "@/data/admin";

export default function Requests() {
  const role = useRole();
  const [type, setType] = useState("");
  const [ref, setRef] = useState(requests[0].ref);
  const list = requests.filter((r) => !type || r.type === type);
  const open = list.find((r) => r.ref === ref) ?? list[0];
  return (
    <>
      <Title action={<label className="flex items-center gap-2">Type <select className="field w-auto" value={type} onChange={(e) => setType(e.target.value)}><option value="">All</option>{[...new Set(requests.map((r) => r.type))].map((t) => <option key={t}>{t}</option>)}</select></label>}>Requests</Title>
      <div className="grid gap-8 xl:grid-cols-[380px_minmax(0,1fr)]">
        <ul className="border-t border-rule">{list.map((r) => <li key={r.ref}><button type="button" aria-pressed={r === open} onClick={() => setRef(r.ref)} className="block w-full border-b border-rule p-4 text-left hover:bg-ivory aria-pressed:bg-gold-2"><span className="flex justify-between gap-3"><b>{r.profile}</b><Status>{r.status}</Status></span><span className="text-[15px] text-muted">{r.type}, {r.age} old</span></button></li>)}</ul>
        <section aria-live="polite" className="bg-ivory p-6">
          <h2 className="display text-2xl">{open.type}: {open.profile}</h2>
          <dl className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-[9rem_1fr] [&_dt]:text-muted">
            <dt>Reference</dt><dd>{open.ref}</dd><dt>From</dt><dd>{role === "Editor" ? "Hidden from editors" : open.email}</dd><dt>Assigned to</dt><dd>{open.assignee || "Nobody yet"}</dd><dt>Message</dt><dd>{open.message}</dd><dt>Evidence</dt><dd>{open.evidence || "None supplied"}</dd>
          </dl>
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <label className="font-semibold">Private note<textarea key={`n${open.ref}`} rows={4} className="field mt-1 font-normal" /></label>
            <label className="font-semibold">Reply to the requester<textarea key={`r${open.ref}`} rows={4} disabled={role === "Editor"} className="field mt-1 font-normal disabled:opacity-60" /></label>
          </div>
        </section>
      </div>
    </>
  );
}
