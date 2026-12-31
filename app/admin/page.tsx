import Link from "next/link";
import { Title } from "@/components/admin/shell";
import { audit, requests, work } from "@/data/admin";
import { listApplications } from "@/lib/applications";
import { allCards } from "@/lib/repo";

export default async function Dashboard() {
  const states = Object.values(work).map((w) => w.state);
  const count = (s: string) => states.filter((x) => x === s).length;
  const waiting = (await listApplications()).filter((a) => a.status === "New").length;
  const cards: [string, number, string][] = [
    ["New applications", waiting, "/admin/applications"],
    ["Drafts", count("Draft"), "/admin/people?state=Draft"], ["Waiting for review", count("In review"), "/admin/review"],
    ["Scheduled", count("Scheduled"), "/admin/people?state=Scheduled"], ["Open requests", requests.filter((r) => r.status !== "Resolved").length, "/admin/requests"],
  ];
  const people = await allCards();
  return (
    <>
      <Title>Dashboard</Title>
      <ul className="grid grid-cols-2 gap-px bg-rule sm:grid-cols-3 xl:grid-cols-5">
        {cards.map(([l, n, h]) => <li key={l} className="bg-ivory"><Link href={h} className="block p-5 hover:bg-gold-2"><span className="display block text-5xl">{n}</span><span className="mt-2 block font-semibold">{l}</span></Link></li>)}
      </ul>
      <div className="mt-12 grid gap-12 xl:grid-cols-2">
        <section>
          <h2 className="display mb-4 text-2xl">Needs attention</h2>
          <ul className="divide-y divide-rule border-y border-rule">
            <li className="py-3"><b>{people.length} profiles have never been reviewed.</b> All of them are sample content.</li>
            {people.some((p) => !p.thumbnail) && <li className="py-3"><b>{people.filter((p) => !p.thumbnail).length} without a portrait.</b> Initials are shown instead.</li>}
            <li className="py-3"><b>No expiring images.</b> Every portrait is public domain or Creative Commons.</li>
            <li className="py-3"><b>No failed jobs.</b> The job queue is not connected yet.</li>
          </ul>
        </section>
        <section>
          <h2 className="display mb-4 text-2xl">Recent activity</h2>
          <ul className="divide-y divide-rule border-y border-rule">{audit.map(([t, who, act, what]) => <li key={t} className="py-3"><b>{act}:</b> {what}<span className="block text-[15px] text-muted">{who}, {t} IST</span></li>)}</ul>
        </section>
      </div>
    </>
  );
}
