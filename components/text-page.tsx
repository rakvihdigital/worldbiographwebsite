import { pages } from "@/data/site";
import { PageHead } from "./page-heading";

export function TextPage({ page }: { page: string }) {
  const p = pages[page];
  return (
    <>
      <PageHead title={p.title}>{p.intro}</PageHead>
      <div className="wrap py-12 text-center md:py-16">
        {p.sections.map((s) => <section key={s.heading} className="reveal mx-auto max-w-2xl py-7"><h2 className="display text-3xl">{s.heading}</h2><p className="mt-3 text-lg">{s.text}</p></section>)}
        <p className="mt-8 text-[15px] text-mist">Draft wording, to be replaced with the final text supplied by the owner.</p>
      </div>
    </>
  );
}
