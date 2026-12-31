import type { Metadata } from "next";
import { PageHead } from "@/components/page-heading";
import { RequestForm } from "@/components/request-form";
import { site } from "@/data/site";

export const metadata: Metadata = { title: "Corrections", description: "Found a mistake, a missing fact or something that should not be here? Tell us, with evidence if you have it.", alternates: { canonical: "/corrections" } };

const steps = [
  ["You get a reference", "Keep it: it identifies your request in any follow-up."],
  ["A reviewer checks the evidence", "They may ask an editor to prepare a change. The editor does not see your email address."],
  ["A second person approves it", "Nobody publishes their own edit. You are told the outcome by email."],
];

export default async function Corrections({ searchParams }: PageProps<"/corrections">) {
  const q = await searchParams;
  const slug = typeof q.profile === "string" && /^[a-z0-9-]+$/.test(q.profile) ? q.profile : null;
  return (
    <>
      <PageHead title="Corrections">Found a mistake, a missing fact or something that should not be here? Tell us, with evidence if you have it.</PageHead>
      <div className="mx-auto w-full max-w-2xl space-y-16 px-5 py-12 md:py-16">
        <RequestForm type={typeof q.type === "string" ? q.type : "correction"} profile={slug ? `${site.url}/${slug}` : ""} />
        <aside>
          <h2 className="display text-center text-3xl">What happens next</h2>
          <ol className="mt-6 ml-1.5 border-l-2 border-gold">
            {steps.map(([h, t]) => <li key={h} className="relative pb-7 pl-7"><span aria-hidden="true" className="absolute -left-[7px] top-2 size-3 rounded-full bg-gold ring-4 ring-navy" /><h3 className="font-semibold">{h}</h3><p>{t}</p></li>)}
          </ol>
        </aside>
      </div>
    </>
  );
}
