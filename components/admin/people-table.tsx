"use client";

import Link from "next/link";
import { useState } from "react";
import { work } from "@/data/admin";
import { professionName } from "@/lib/labels";
import { fold } from "@/lib/search";
import type { Person } from "@/lib/types";
import { Status, Table } from "./shell";

type Row = Pick<Person, "id" | "slug" | "name" | "aliases" | "professions">;

export function PeopleTable({ people, initialState }: { people: Row[]; initialState: string }) {
  const [q, setQ] = useState("");
  const [state, setState] = useState(initialState);
  const [profession, setProfession] = useState("");
  const rows = people.filter((p) =>
    (!q || [p.id, p.name, ...p.aliases].some((s) => fold(s).includes(fold(q)))) && (!state || (work[p.id]?.state ?? "None") === state) && (!profession || p.professions.includes(profession)));
  return (
    <>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <label><span className="font-semibold">Name, ID or alias</span><input className="field mt-1" type="search" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <label><span className="font-semibold">Working state</span><select className="field mt-1" value={state} onChange={(e) => setState(e.target.value)}><option value="">Any</option>{["None", "Draft", "In review", "Scheduled"].map((s) => <option key={s}>{s}</option>)}</select></label>
        <label><span className="font-semibold">Profession</span><select className="field mt-1" value={profession} onChange={(e) => setProfession(e.target.value)}><option value="">Any</option>{[...new Set(people.flatMap((p) => p.professions))].sort().map((s) => <option key={s} value={s}>{professionName(s)}</option>)}</select></label>
      </div>
      <p role="status" className="mb-3">{rows.length} {rows.length === 1 ? "profile" : "profiles"}</p>
      {rows.length ? (
        <Table head={["Name", "ID", "Public", "Working copy", ""]}>
          {rows.map((p) => {
            const w = work[p.id];
            return <tr key={p.id}><td><Link href={`/admin/people/${p.id}`} className="link font-semibold">{p.name}</Link></td><td className="text-muted">{p.id}</td><td><Status>Live</Status></td><td>{w ? <><Status>{w.state}</Status><span className="block text-[14px] text-muted">{w.author}{w.note && `, ${w.note}`}</span></> : <span className="text-muted">None</span>}</td><td><Link className="link" href={`/${p.slug}`}>View live</Link></td></tr>;
          })}
        </Table>
      ) : <p className="bg-ivory p-6">No profiles match. <button type="button" className="link font-semibold" onClick={() => { setQ(""); setState(""); setProfession(""); }}>Clear all</button></p>}
    </>
  );
}
