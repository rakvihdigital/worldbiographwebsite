import Link from "next/link";
import { Backdrop } from "@/components/page-heading";
import { SearchBox } from "@/components/search-box";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <div className="site on-navy">
      <SiteHeader />
      <main className="relative isolate grid min-h-svh place-items-center overflow-hidden px-5 py-32 text-center">
        <Backdrop />
        <div className="w-full max-w-2xl">
          <h1 className="display text-[clamp(2.8rem,7vw,5.5rem)]">There is no page here</h1>
          <p className="mb-9 mt-5 text-lg text-mist">The link may be old, or the profile may not be published. Search for the person, or go to the <Link href="/people" className="link text-ivory">full list of people</Link>.</p>
          <SearchBox hideLabel />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
