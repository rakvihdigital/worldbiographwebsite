import type { Metadata } from "next";
import { ApplicationForm } from "@/components/application-form";
import { PageHead } from "@/components/page-heading";

export const metadata: Metadata = { title: "Apply for a profile", description: "Apply for a WorldBiograph profile of yourself or someone you represent.", alternates: { canonical: "/apply" } };

export default function Apply() {
  return (
    <>
      <PageHead title="Apply for a profile">For yourself, or for someone you represent. A member of our team checks the details, and approved profiles appear on the site.</PageHead>
      <div className="mx-auto max-w-2xl px-5 py-12 md:py-16"><ApplicationForm /></div>
    </>
  );
}
