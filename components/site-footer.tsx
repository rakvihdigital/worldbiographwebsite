import Link from "next/link";
import { nav } from "@/data/site";
import { Wordmark } from "./wordmark";

const support = [
  ["/about", "About"], ["/contact", "Contact"], ["/editorial-policy", "Editorial policy"], ["/corrections", "Corrections"],
  ["/privacy", "Privacy"], ["/terms", "Terms"], ["/contact?type=copyright", "Copyright complaints"],
];

export function SiteFooter() {
  const row = "flex flex-wrap justify-center gap-x-8";
  return (
    <footer className="relative isolate overflow-hidden pt-16 text-center md:pt-24">
      <section aria-labelledby="apply-title" className="wrap">
        <div className="reveal relative isolate overflow-hidden rounded-3xl bg-[linear-gradient(115deg,#f0e0b9,#d9bf8a_45%,#b48f4b)] px-6 py-16 text-navy md:py-24">
          <div aria-hidden="true" className="glow absolute -top-1/2 left-1/2 -z-10 -ml-[350px] size-[700px] rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.6),transparent_65%)]" />
          <h2 id="apply-title" className="display text-[clamp(2.6rem,7vw,5.75rem)]">Whose story is missing?</h2>
          <p className="mx-auto mb-9 mt-5 max-w-xl text-lg font-medium">Apply for a profile of yourself, or of someone you represent. Our team reads every application before it is published.</p>
          <Link href="/apply" className="btn min-h-14 bg-navy px-10 text-lg text-ivory hover:bg-panel">Fill in an application</Link>
        </div>
      </section>
      <div className="wrap flex flex-col items-center gap-7 pb-10 pt-20">
        <Link href="/" aria-label="WorldBiograph home"><Wordmark className="text-[clamp(2.6rem,8vw,5.5rem)]" /></Link>
        <nav aria-label="Explore"><ul className={`${row} text-lg font-semibold`}>{[...nav, { href: "/apply", label: "Apply" }].map((n) => <li key={n.href}><Link className="inline-flex min-h-11 items-center hover:text-gold" href={n.href}>{n.label}</Link></li>)}</ul></nav>
        <nav aria-label="Trust and support"><ul className={row}>{support.map(([h, l]) => <li key={h}><Link className="inline-flex min-h-11 items-center text-mist hover:text-gold" href={h}>{l}</Link></li>)}</ul></nav>
      </div>
      <p className="wrap border-t border-white/10 py-6 text-[15px] text-mist">© {new Date().getFullYear()} WorldBiograph, RAKVIH Solutions Private Limited. Preview build: sample profiles and stories are awaiting editorial review.</p>
    </footer>
  );
}
