"use client";

import { useState } from "react";
import { Status, Title, useRole } from "@/components/admin/shell";
import { reviewItem as r } from "@/data/admin";

export default function Review() {
  const role = useRole();
  const [reason, setReason] = useState("");
  const [outcome, setOutcome] = useState("");
  const missing = r.changes.filter((c) => !c.source).length;
  return (
    <>
      <Title>Review</Title>
      <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-2"><h2 className="display text-2xl">{r.name}, revision {r.revision}</h2><Status>In review</Status><span className="text-muted">{r.author}, {r.submitted}</span></div>
      {missing > 0 && <p className="mb-6 border-l-4 border-alert bg-[#fbeeeb] p-4"><b>{missing === 1 ? "One change has" : `${missing} changes have`} no source.</b> Return it for evidence, or confirm it yourself.</p>}
      <div className="space-y-6">
        {r.changes.map((c) => (
          <section key={c.field} className="border border-rule">
            <h3 className="flex flex-wrap justify-between gap-2 bg-ivory px-4 py-2 font-semibold">{c.field}<span className={`font-normal ${c.source ? "text-muted" : "text-alert"}`}>{c.source ? `Source: ${c.source}` : "No source"}</span></h3>
            <div className="grid md:grid-cols-2 md:divide-x md:divide-rule">
              <div className="p-4"><p className="text-[14px] text-muted">Live now</p>{c.before ? <del className="decoration-alert">{c.before}</del> : <span className="text-muted">Empty</span>}</div>
              <div className="bg-[#eef5f0] p-4 max-md:border-t max-md:border-rule"><p className="text-[14px] text-muted">Submitted</p><ins className="no-underline">{c.after}</ins></div>
            </div>
          </section>
        ))}
      </div>
      {role === "Reviewer" ? (
        <div className="mt-8 max-w-2xl">
          <label className="font-semibold" htmlFor="reason">Comment for the author</label>
          <p className="text-[15px] text-muted">Required when you return a revision.</p>
          <textarea id="reason" rows={3} className="field mt-1" value={reason} onChange={(e) => setReason(e.target.value)} />
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className="btn bg-navy text-ivory" onClick={() => setOutcome("Approve")}>Approve</button>
            <button type="button" className="btn border border-navy" disabled={!reason.trim()} onClick={() => setOutcome("Return to author")}>Return to author</button>
          </div>
          <p role="status" className="mt-4 font-semibold">{outcome && `“${outcome}” chosen. This is a preview, so the revision has not changed.`}</p>
        </div>
      ) : <p className="mt-8 bg-ivory p-4">{role === "Editor" ? "Editors can read submissions but cannot approve or publish them." : "Administrators need the Reviewer role as well to decide on a revision."}</p>}
    </>
  );
}
