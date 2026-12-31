"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav } from "@/data/site";
import { Wordmark } from "./wordmark";

/** Fixed on every page. Clear at the top, frosted glass once the page moves beneath it. */
export function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 16);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onWide = () => innerWidth >= 768 && setOpen(false);
    addEventListener("keydown", onKey);
    addEventListener("resize", onWide);
    return () => {
      document.documentElement.style.overflow = "";
      removeEventListener("keydown", onKey);
      removeEventListener("resize", onWide);
    };
  }, [open]);

  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? "page" as const : undefined);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-500 ${open ? "border-white/10 bg-navy" : scrolled ? "border-white/10 bg-navy/55 backdrop-blur-xl backdrop-saturate-150" : "border-transparent"}`}>
      <div className="wrap flex h-[76px] items-center justify-between gap-6 md:grid md:grid-cols-[1fr_auto_1fr]">
        <Link href="/" aria-label="WorldBiograph home" className="justify-self-start"><Wordmark className="text-[25px]" /></Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={current(n.href)} className="flex min-h-11 items-center rounded-full px-4 font-medium transition-colors duration-300 hover:bg-white/10 aria-[current]:text-gold lg:px-5">{n.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 justify-self-end max-md:hidden">
          <Link href="/people#search" aria-label="Search people" className="grid size-11 place-items-center rounded-full transition-colors duration-300 hover:bg-white/10">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m16.5 16.5 4 4" /></svg>
          </Link>
          <Link href="/apply" className="btn bg-gold text-navy hover:bg-gold-2">Apply</Link>
        </div>
        <button ref={button} type="button" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)} className="btn glass md:hidden">{open ? "Close" : "Menu"}</button>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label="Main" className="flex h-[calc(100dvh-77px)] flex-col items-center justify-center gap-3 overflow-y-auto bg-navy px-5 pb-10 md:hidden">
          {nav.map((n, i) => <Link key={n.href} href={n.href} aria-current={current(n.href)} className="display enter flex min-h-14 items-center text-[2.6rem] aria-[current]:text-gold" style={{ animationDuration: "0.3s", animationDelay: `${i * 0.03}s` }}>{n.label}</Link>)}
          <div className="mt-6 flex w-full max-w-xs flex-col gap-3">
            <Link href="/people#search" className="btn bg-gold text-navy">Search people</Link>
            <Link href="/apply" className="btn border border-gold/60 text-gold">Apply for a profile</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
