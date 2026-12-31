"use client";

import { useState } from "react";

export function Share({ title }: { title: string }) {
  const [note, setNote] = useState("");
  const copy = async () => {
    try { await navigator.clipboard.writeText(location.href.split("#")[0]); setNote("Link copied"); }
    catch { setNote("Copy the link from your address bar"); }
  };
  const share = async () => {
    if (!navigator.share) return copy();
    try { await navigator.share({ title, url: location.href.split("#")[0] }); } catch { /* closed by the visitor */ }
  };
  const cls = "btn border border-gold text-gold hover:bg-gold hover:text-navy";
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <button type="button" className={cls} onClick={share}>Share</button>
      <button type="button" className={cls} onClick={copy}>Copy link</button>
      <span role="status" className="text-gold">{note}</span>
    </div>
  );
}
