"use client";

import { useState } from "react";
import { Status, Table, Title, useRole } from "@/components/admin/shell";
import { homeBlocks, pages } from "@/data/site";
import { stories } from "@/data/stories";
import { collections } from "@/data/taxonomy";

export default function Content() {
  const role = useRole();
  const [blocks, setBlocks] = useState(homeBlocks);
  const [width, setWidth] = useState<"Phone" | "Desktop">("Desktop");
  const move = (i: number, by: number) => { const b = [...blocks]; [b[i], b[i + by]] = [b[i + by], b[i]]; setBlocks(b); };
  const small = "grid size-11 place-items-center rounded-sm border border-navy disabled:opacity-30";
  return (
    <>
      <Title>Content</Title>
      <div className="grid gap-10 xl:grid-cols-2">
        <section>
          <h2 className="display mb-1 text-2xl">Homepage sections</h2>
          <p className="mb-4 text-muted">The featured portrait and search always come first.{role !== "Reviewer" && " Only reviewers can publish homepage changes."}</p>
          <ol className="border-t border-rule">{blocks.map((b, i) => (
            <li key={b.type} className="flex items-center gap-3 border-b border-rule py-2.5">
              <button type="button" className={small} disabled={i === 0} aria-label={`Move ${b.label} up`} onClick={() => move(i, -1)}>↑</button>
              <button type="button" className={small} disabled={i === blocks.length - 1} aria-label={`Move ${b.label} down`} onClick={() => move(i, 1)}>↓</button>
              <span className={`flex-1 font-semibold ${b.visible ? "" : "text-muted line-through"}`}>{b.label}</span>
              <label className="flex min-h-11 items-center gap-2"><input type="checkbox" className="size-5 accent-navy" checked={b.visible} onChange={() => setBlocks(blocks.map((x) => (x === b ? { ...x, visible: !x.visible } : x)))} />Show</label>
            </li>
          ))}</ol>
        </section>
        <section>
          <div className="mb-4 flex items-center justify-between gap-4"><h2 className="display text-2xl">Preview</h2><div className="flex">{(["Phone", "Desktop"] as const).map((w) => <button key={w} type="button" aria-pressed={w === width} onClick={() => setWidth(w)} className="min-h-11 border border-navy px-4 aria-pressed:bg-navy aria-pressed:text-ivory">{w}</button>)}</div></div>
          <div className={`mx-auto space-y-1 border border-rule bg-ivory p-2 ${width === "Phone" ? "max-w-[220px]" : ""}`}>
            <div className={`grid place-items-center bg-navy text-ivory ${width === "Phone" ? "h-40" : "h-28"}`}>Featured portrait and search</div>
            {blocks.filter((b) => b.visible).map((b) => <div key={b.type} className="grid h-14 place-items-center bg-ivory-2 text-center text-[15px]">{b.label}</div>)}
          </div>
        </section>
      </div>
      <h2 className="display mb-3 mt-14 text-2xl">Stories, collections and pages</h2>
      <Table head={["Title", "Type", "State"]}>
        {[...stories.map((s) => [s.title, "Story"]), ...collections.map((c) => [c.title, "Collection"]), ...Object.values(pages).map((p) => [p.title, "Page"])].map(([t, k]) => <tr key={k + t}><td className="font-semibold">{t}</td><td>{k}</td><td><Status>Live</Status></td></tr>)}
      </Table>
    </>
  );
}
