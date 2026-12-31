"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { approveApplication, declineApplication } from "@/app/admin/applications/actions";
import type { Application } from "@/lib/applications";
import { formatDate } from "@/lib/dates";
import { Portrait } from "../portrait";
import { Status, useRole } from "./shell";

type Item = Application & { professionNames: string; countryLabel: string; duplicates: { name: string; slug: string; born: string }[] };
const TABS = ["New", "Approved", "Declined"] as const;

export function ApplicationQueue({ items }: { items: Item[] }) {
  const role = useRole();
  const [tab, setTab] = useState<Item["status"]>("New");
  const [selected, setSelected] = useState("");
  const [reason, setReason] = useState("");
  const [note, setNote] = useState<{ text: string; slug?: string } | null>(null);
  const [busy, start] = useTransition();
  const list = items.filter((a) => a.status === tab);
  const a = list.find((x) => x.id === selected) ?? list[0];
  const canDecide = role !== "Editor";

  const act = (item: Item, run: () => Promise<void>, text: string) => start(async () => {
    try { await run(); setReason(""); setNote({ text }); }
    catch { setNote({ text: "That did not go through. Nothing was changed, so please try again." }); }
    setSelected("");
  });
  const link = (s: string) => <a href={s} target="_blank" rel="noopener noreferrer" className="link break-all">{s}</a>;

  return (
    <>
      <div className="mb-6 flex gap-6 border-b border-rule" role="group" aria-label="Status">
        {TABS.map((t) => <button key={t} type="button" aria-pressed={t === tab} onClick={() => { setTab(t); setSelected(""); setNote(null); }} className="min-h-12 border-b-[3px] border-transparent font-semibold text-muted aria-pressed:border-navy aria-pressed:text-ink">{t} ({items.filter((x) => x.status === t).length})</button>)}
      </div>
      <p role="status" className={note ? "mb-6 bg-[#eef5f0] p-4 font-semibold" : ""}>{note?.text}</p>
      {!a ? (
        <div className="bg-ivory p-10 text-center"><h2 className="display text-2xl">{tab === "New" ? "No applications waiting" : `Nothing ${tab.toLowerCase()} yet`}</h2><p className="mt-2">People apply from the footer of every page. <Link className="link font-semibold" href="/apply">Open the form</Link></p></div>
      ) : (
        <div className="grid gap-8 xl:grid-cols-[320px_minmax(0,1fr)]">
          <ul className="border-t border-rule">{list.map((x) => <li key={x.id}><button type="button" aria-pressed={x === a} onClick={() => { setSelected(x.id); setReason(""); }} className="block w-full border-b border-rule p-4 text-left hover:bg-ivory aria-pressed:bg-gold-2"><b className="block">{x.name}</b><span className="text-[15px] text-muted">{x.role}, {formatDate(x.receivedAt.slice(0, 10))}</span></button></li>)}</ul>
          <article className="bg-ivory p-6 md:p-8">
            <div className="flex flex-wrap gap-6">
              <Portrait src={a.photo ? `/api/v1/photos/${a.id}` : null} name={a.name} sizes="150px" className="aspect-[4/5] w-[150px] shrink-0" />
              <div className="min-w-0 flex-1 basis-64"><Status>{a.status}</Status><h2 className="display mt-2 text-4xl">{a.name}</h2><p className="mt-1 font-semibold">{a.role}</p><p className="mt-3">{a.summary}</p></div>
            </div>
            {a.duplicates.length > 0 && a.status !== "Approved" && <p className="mt-6 border-l-4 border-alert bg-[#fbeeeb] p-4"><b>There is already a profile with this name.</b> Check it is a different person: {a.duplicates.map((d) => <Link key={d.slug} className="link" href={`/${d.slug}`}>{d.name}, born {d.born.slice(0, 4)}</Link>)}</p>}
            <h3 className="mt-8 font-semibold">Biography</h3>
            <p className="mt-1 whitespace-pre-line">{a.biography}</p>
            <dl className="mt-8 grid gap-x-6 gap-y-3 sm:grid-cols-[10rem_1fr] [&_dd]:min-w-0 [&_dt]:text-muted">
              <dt>Evidence</dt><dd>{link(a.source)}</dd><dt>Professions</dt><dd>{a.professionNames}</dd><dt>Born</dt><dd>{formatDate(a.born)}, {a.birthplace}</dd><dt>Country</dt><dd>{a.countryLabel}</dd>
              <dt>Photo credit</dt><dd>{a.photo ? a.photoCredit : "No photo supplied"}</dd><dt>Applying as</dt><dd>{a.relationship === "self" ? "The person themselves" : "A representative"}</dd><dt>Email (private)</dt><dd>{canDecide ? a.email : "Hidden from editors"}</dd><dt>Reference</dt><dd>{a.reference}</dd>
              {a.reason && <><dt>Reason declined</dt><dd>{a.reason}</dd></>}
            </dl>
            {canDecide ? (
              <div className="mt-8 border-t border-rule pt-6">
                {a.status === "Approved" ? <Link href={`/${a.slug}`} className="btn bg-navy text-ivory">View the live profile</Link>
                  : <button type="button" disabled={busy} className="btn bg-navy text-ivory" onClick={() => act(a, () => approveApplication(a.id), `${a.name} is approved and live on the site.`)}>{busy ? "Saving…" : "Approve and publish"}</button>}
                {a.status !== "Declined" && (
                  <div className="mt-6 max-w-xl">
                    <label htmlFor="reason" className="font-semibold">{a.status === "Approved" ? "Reason for taking this profile down" : "Reason for declining"}</label>
                    <textarea id="reason" rows={2} maxLength={1000} className="field mt-1" value={reason} onChange={(e) => setReason(e.target.value)} />
                    <button type="button" disabled={busy || !reason.trim()} className="btn mt-3 border border-alert text-alert" onClick={() => act(a, () => declineApplication(a.id, reason), a.status === "Approved" ? `${a.name} has been taken off the site.` : `${a.name} was declined. The applicant has not been emailed, because email is not connected yet.`)}>{a.status === "Approved" ? "Take down" : "Decline"}</button>
                  </div>
                )}
              </div>
            ) : <p className="mt-8 border-t border-rule pt-6">Editors can read applications but cannot approve or decline them.</p>}
          </article>
        </div>
      )}
    </>
  );
}
