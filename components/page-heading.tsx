import Image from "next/image";
import { allCards } from "@/lib/repo";

/** A wall of portraits, faded into the page, behind every heading except profiles. */
export async function Backdrop() {
  const people = (await allCards()).filter((p) => p.thumbnail).slice(0, 14);
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
      <div className="grid h-full grid-cols-4 gap-2 opacity-45 sm:grid-cols-7">
        {people.slice(0, 7).map((p, i) => <div key={p.id} className={`relative h-full overflow-hidden ${i > 3 ? "max-sm:hidden" : ""}`}><Image src={p.thumbnail!} alt="" fill sizes="220px" className="object-cover" style={{ objectPosition: p.focal }} /></div>)}
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(55%_75%_at_50%_55%,rgb(7_15_34/0.9),transparent),linear-gradient(to_bottom,rgb(7_15_34/0.55),#070f22_96%)]" />
    </div>
  );
}

export function PageHead({ title, children, crumb }: { title: string; children?: React.ReactNode; crumb?: React.ReactNode }) {
  return (
    <div className="relative isolate overflow-hidden text-center">
      <Backdrop />
      <div className="wrap pb-12 pt-36 md:pb-16 md:pt-44">
        {crumb && <div className="mb-4 font-semibold text-gold">{crumb}</div>}
        <h1 className="display enter text-[clamp(3rem,8vw,6.5rem)]">{title}</h1>
        {children && <div className="enter mx-auto mt-5 max-w-2xl text-lg text-ivory/85 [--delay:.12s]">{children}</div>}
      </div>
    </div>
  );
}
