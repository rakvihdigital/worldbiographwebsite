"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { work } from "@/data/admin";
import { formatDate, isValidPartialDate } from "@/lib/dates";
import { professionName } from "@/lib/labels";
import type { Person } from "@/lib/types";
import { Portrait } from "../portrait";
import { Status, Table, Title, useRole } from "./shell";

const TABS = ["Identity", "Biography", "Roles", "Media", "Sources", "SEO", "History"] as const;

function validate(p: Person) {
  const e: Record<string, string> = {};
  if (!p.name.trim()) e.name = "Enter the public name.";
  if (!p.summary.trim()) e.summary = "A summary is required before review.";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)) e.slug = "Use lowercase letters, numbers and single hyphens.";
  if (!isValidPartialDate(p.born)) e.born = "Use YYYY, YYYY-MM or YYYY-MM-DD, and a real date.";
  if (p.died && !isValidPartialDate(p.died)) e.died = "Use YYYY, YYYY-MM or YYYY-MM-DD, and a real date.";
  else if (p.died && !e.born && p.died.slice(0, p.born.length) < p.born.slice(0, p.died.length)) e.died = "This is earlier than the birth date.";
  if (!p.professions.length) e.professions = "Add at least one profession.";
  if (!p.sources.length) e.sources = "Add at least one source.";
  return e;
}

export function Editor({ person }: { person: Person }) {
  const role = useRole();
  const [p, setP] = useState(person);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Identity");
  const errors = validate(p);
  const changed = JSON.stringify(p) !== JSON.stringify(person);
  const locked = role !== "Editor";
  const set = (patch: Partial<Person>) => setP({ ...p, ...patch });

  const input = (key: "name" | "slug" | "born" | "died" | "birthplace" | "role" | "summary", label: string, hint = "", long = false): ReactNode => {
    const props = { id: key, className: `field mt-1 ${errors[key] ? "border-2 border-alert" : ""}`, value: p[key] ?? "", readOnly: locked, "aria-invalid": Boolean(errors[key]), "aria-describedby": `${key}-note`, onChange: (e: { target: { value: string } }) => set({ [key]: e.target.value }) };
    return <div className={long ? "sm:col-span-2" : ""}><label htmlFor={key} className="font-semibold">{label}</label>{long ? <textarea rows={4} {...props} /> : <input {...props} />}<p id={`${key}-note`} className={`mt-1 text-[14px] ${errors[key] ? "font-semibold text-alert" : "text-muted"}`}>{errors[key] ?? hint}</p></div>;
  };

  const panels: Record<(typeof TABS)[number], ReactNode> = {
    Identity: <div className="grid gap-5 sm:grid-cols-2">{input("name", "Public name")}{input("role", "Short role")}{input("born", "Born", "YYYY, YYYY-MM or YYYY-MM-DD")}{input("died", "Died", "Leave empty if living")}{input("birthplace", "Birthplace")}{input("summary", "Summary", `${p.summary.length} characters`, true)}<p className="sm:col-span-2"><b>Professions:</b> {p.professions.map(professionName).join(", ")}<br /><b>Aliases:</b> {p.aliases.join("; ") || "None"}</p></div>,
    Biography: <div className="space-y-6">{p.biography.map((b, i) => <div key={i}><label className="font-semibold">{b.heading}<textarea rows={6} readOnly={locked} className="field mt-1 font-normal" value={b.text.join("\n\n")} onChange={(e) => set({ biography: p.biography.map((x, j) => (j === i ? { ...x, text: e.target.value.split("\n\n") } : x)) })} /></label></div>)}</div>,
    Roles: p.positions.length + p.works.length ? <Table head={["Type", "Title", "Role or place", "Dates"]}>{p.positions.map((o) => <tr key={o.office}><td>Office</td><td>{o.office}</td><td>{o.jurisdiction}</td><td>{formatDate(o.start)} to {o.end ? formatDate(o.end) : "present"}</td></tr>)}{p.works.map((w) => <tr key={w.title}><td>{w.medium}</td><td>{w.title}</td><td>{w.role}</td><td>{w.year}</td></tr>)}</Table> : <p>No positions or credits recorded.</p>,
    Media: <div className="grid gap-6 sm:grid-cols-[200px_1fr]"><Portrait src={p.portrait?.src ?? null} name={p.name} focal={p.focal} sizes="200px" />{p.portrait ? <dl className="[&_dd]:mb-3 [&_dt]:text-[14px] [&_dt]:text-muted"><dt>Rights holder or creator</dt><dd>{p.portrait.artist}</dd><dt>Permitted use</dt><dd>{p.portrait.license}</dd><dt>Expiry</dt><dd>None</dd><dt>Alternative text</dt><dd>Portrait of {p.name}</dd></dl> : <p>No portrait. Initials are shown on the site.</p>}</div>,
    Sources: <Table head={["Title", "Publisher", "Accessed"]}>{p.sources.map((s) => <tr key={s.url}><td><a className="link" href={s.url}>{s.title}</a></td><td>{s.publisher}</td><td>{formatDate(s.accessed)}</td></tr>)}</Table>,
    SEO: <div className="grid gap-5">{input("slug", "Address", "Changing this creates a permanent redirect from the old address.")}<div className="max-w-xl border border-rule p-5"><p className="text-[14px] text-muted">worldbiograph.com/people/{p.slug}</p><p className="text-xl text-navy-3">{p.name} | WorldBiograph</p><p className="line-clamp-2">{p.summary}</p></div></div>,
    History: <Table head={["Revision", "State", "Author", "Date"]}><tr><td>1</td><td><Status>Live</Status></td><td>Sample import</td><td>{formatDate(p.updated)}</td></tr></Table>,
  };

  const problems = Object.values(errors);
  return (
    <>
      <Title action={<div className="flex flex-wrap gap-3"><Link className="btn border border-navy" href={`/${person.slug}`}>View live</Link>{role === "Editor" && <button type="button" className="btn bg-navy text-ivory" disabled>Submit for review</button>}</div>}>{person.name}</Title>
      <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-2"><span>Public: <Status>Live</Status></span><span>Working copy: <Status>{work[person.id]?.state ?? "None"}</Status></span><span className="text-muted">{locked ? "Read only. Switch to Editor to try the form." : changed ? "Changed on this screen, not saved" : "No changes"}</span></div>
      <div className={`mb-8 border-l-4 p-4 ${problems.length ? "border-alert bg-[#fbeeeb]" : "border-ok bg-[#eef5f0]"}`} role="status">
        {problems.length ? <><b>{problems.length === 1 ? "One thing" : `${problems.length} things`} to fix before review</b><ul className="list-disc pl-5">{problems.map((x) => <li key={x}>{x}</li>)}</ul></> : <b>Everything required for review is here.</b>}
      </div>
      <div className="mb-8 flex gap-6 overflow-x-auto border-b border-rule" role="group" aria-label="Sections">
        {TABS.map((t) => <button key={t} type="button" aria-pressed={t === tab} onClick={() => setTab(t)} className="min-h-12 shrink-0 border-b-[3px] border-transparent font-semibold text-muted aria-pressed:border-navy aria-pressed:text-ink">{t}</button>)}
      </div>
      {panels[tab]}
    </>
  );
}
