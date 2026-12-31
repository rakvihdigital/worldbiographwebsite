import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site on-navy">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-[60] focus:bg-gold focus:p-3 focus:text-navy">Skip to content</a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </div>
  );
}
