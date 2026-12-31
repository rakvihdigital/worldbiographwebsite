"use client";

import { Status, Table, Title, useRole } from "@/components/admin/shell";
import { audit, staff } from "@/data/admin";
import { countries, professions } from "@/data/taxonomy";

export default function Settings() {
  const role = useRole();
  if (role !== "Administrator")
    return <><Title>Settings</Title><p className="bg-ivory p-6">Only administrators can see staff, categories and the audit log. Switch “View as” to Administrator to preview this screen.</p></>;
  return (
    <>
      <Title>Settings</Title>
      <h2 className="display mb-3 text-2xl">Staff</h2>
      <Table head={["Name", "Email", "Role", "Access"]}>{staff.map((s) => <tr key={s.email}><td className="font-semibold">{s.name}</td><td>{s.email}</td><td>{s.role}</td><td>{s.active ? "Active" : <Status>Suspended</Status>}</td></tr>)}</Table>
      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        {([["Professions", professions], ["Countries", countries]] as const).map(([t, l]) => <section key={t}><h2 className="display mb-3 text-2xl">{t}</h2><ul className="flex flex-wrap gap-2">{l.map((x) => <li key={x.slug} className="bg-ivory-2 px-3 py-1.5">{x.name}</li>)}</ul></section>)}
      </div>
      <h2 className="display mb-3 mt-12 text-2xl">Audit log</h2>
      <Table head={["Time (IST)", "Who", "Action", "Target"]}>{audit.map((a) => <tr key={a[0]}>{a.map((c) => <td key={c}>{c}</td>)}</tr>)}</Table>
    </>
  );
}
