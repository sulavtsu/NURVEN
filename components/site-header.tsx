"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

const links = [
  ["About", "/about"],
  ["Divisions", "/divisions"],
  ["Services", "/services"],
  ["Solutions", "/solutions"],
  ["Portfolio", "/projects"],
  ["Cases", "/case-studies"],
  ["Labs", "/labs"],
  ["Assessment", "/assessment"],
  ["Careers", "/careers"],
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  if (pathname.startsWith("/admin")) return null;

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-obsidian/88 backdrop-blur-xl">
      <div className="wide-shell flex h-18 items-center justify-between">
        <Link href="/" aria-label="NUVREN home" className="group flex items-center gap-3" onClick={() => setOpen(false)}>
          <Image
            src="/nuvren-logo-horizontal.png"
            alt="NUVREN"
            width={641}
            height={154}
            priority
            className="h-15 w-auto max-w-65 object-contain"
          />
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-6 xl:flex">
          {links.map(([label, href]) => (
            <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={`relative py-7 text-[12px] transition ${isActive(href) ? "text-pearl" : "text-silver/65 hover:text-pearl"}`}>
              {label}
              {isActive(href) && <span className="absolute bottom-0 left-0 h-px w-full bg-signal" />}
            </Link>
          ))}
        </nav>
        <Link href="/login" className="hidden text-xs text-silver/65 transition hover:text-pearl xl:inline-flex">
          Sign in
        </Link>
        <Link href="/contact" className="button-secondary hidden min-h-10.5 px-4 text-xs sm:inline-flex">
          Let&apos;s talk <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
        <button
          type="button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen(!open)}
          className="grid h-10 w-10 place-items-center border border-silver/20 text-pearl xl:hidden"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {open && (
        <>
          <button type="button" aria-label="Close navigation" onClick={() => setOpen(false)} className="fixed inset-x-0 bottom-0 top-18 z-40 bg-black/55 backdrop-blur-sm xl:hidden" />
          <nav id="mobile-navigation" aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 top-18 z-50 overflow-y-auto border-t rule bg-obsidian px-5 pb-8 pt-3 xl:hidden">
            <div className="mx-auto max-w-md">
              {links.map(([label, href]) => (
                <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} onClick={() => setOpen(false)} className={`flex min-h-14 items-center justify-between border-b rule text-[15px] ${isActive(href) ? "text-signal" : "text-silver"}`}>
                  {label}
                  {isActive(href) && <span className="h-1.5 w-1.5 rounded-full bg-signal" />}
                </Link>
              ))}
              <Link href="/login" onClick={() => setOpen(false)} className="flex min-h-14 items-center border-b rule text-[15px] text-silver">
                Sign in
              </Link>
              <Link href="/contact" onClick={() => setOpen(false)} className="button-primary mt-5 w-full">
                Get in touch <ArrowUpRight size={15} />
              </Link>
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
