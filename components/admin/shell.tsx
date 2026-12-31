"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useState, type ReactNode } from "react";
import type { Role } from "@/data/admin";
import { Wordmark } from "../wordmark";

const RoleContext = createContext<Role>("Reviewer");
export const useRole = () => useContext(RoleContext);

const NAV = [["/admin", "Dashboard"], ["/admin/applications", "Applications"], ["/admin/people", "People"], ["/admin/review", "Review"], ["/admin/requests", "Requests"], ["/admin/content", "Content"], ["/admin/settings", "Settings"]];

export function AdminShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [role, setRole] = useState<Role>("Reviewer");
  const [open, setOpen] = useState(false);
  return (
    <RoleContext value={role}>
      <div className="min-h-dvh bg-white text-[16px] lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
        <div className="on-navy bg-navy text-ivory lg:sticky lg:top-0 lg:h-dvh lg:p-6">
          <div className="flex items-center justify-between p-4 lg:p-0">
            <Link href="/admin"><Wordmark className="text-xl" /></Link>
            <button type="button" className="btn border border-gold text-gold lg:hidden" aria-expanded={open} aria-controls="admin-nav" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
          </div>
          <nav id="admin-nav" aria-label="Admin" className={`${open ? "" : "hidden"} p-4 lg:mt-10 lg:block lg:p-0`}>
            <ul className="space-y-1">{NAV.map(([h, l]) => {
              const active = h === "/admin" ? path === h : path.startsWith(h);
              return <li key={h}><Link href={h} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined} className="flex min-h-11 items-center rounded-sm px-3 text-mist hover:text-ivory aria-[current]:bg-gold aria-[current]:font-semibold aria-[current]:text-navy">{l}</Link></li>;
            })}</ul>
            <Link href="/" className="mt-8 flex min-h-11 items-center px-3 text-gold hover:underline">View the website</Link>
          </nav>
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-gold-2 px-5 py-2.5 lg:px-10">
            <p>{path.startsWith("/admin/applications") ? <><b>Working.</b> Applications and decisions are saved on this computer.</> : <><b>Design preview.</b> Sample records, and changes on this screen are not saved.</>}</p>
            <label className="flex items-center gap-2">View as
              <select className="field w-auto" value={role} onChange={(e) => setRole(e.target.value as Role)}>{["Administrator", "Editor", "Reviewer"].map((r) => <option key={r}>{r}</option>)}</select>
            </label>
          </div>
          <main className="max-w-[1240px] px-5 py-8 lg:px-10">{children}</main>
        </div>
      </div>
    </RoleContext>
  );
}

export const Title = ({ children, action }: { children: ReactNode; action?: ReactNode }) => (
  <div className="mb-8 flex flex-wrap items-center justify-between gap-4"><h1 className="display text-4xl">{children}</h1>{action}</div>
);

const TONE: Record<string, string> = { Approved: "bg-[#dcebe1] text-ok", Declined: "bg-[#f6dfdb] text-alert", Live: "bg-[#dcebe1] text-ok", "In review": "bg-gold-2 text-[#5c4212]", New: "bg-gold-2 text-[#5c4212]", Scheduled: "bg-[#dfe5f3] text-navy", Assigned: "bg-[#dfe5f3] text-navy", Suspended: "bg-[#f6dfdb] text-alert" };
export const Status = ({ children }: { children: string }) => <span className={`inline-block whitespace-nowrap rounded-sm px-2 py-0.5 text-[14px] font-semibold ${TONE[children] ?? "bg-ivory-2 text-ink"}`}>{children}</span>;

export const Table = ({ head, children }: { head: string[]; children: ReactNode }) => (
  <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left [&_td]:border-b [&_td]:border-rule [&_td]:py-3 [&_td]:pr-4 [&_th]:border-b-2 [&_th]:border-navy [&_th]:py-2 [&_th]:pr-4"><thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>
);
