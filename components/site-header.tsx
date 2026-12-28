"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

const links = [
  ["About", "/about"],
  ["Divisions", "/divisions"],
  ["Services", "/services"],
  ["Solutions", "/solutions"],
  ["Work", "/projects"],
  ["Research", "/research"],
  ["Careers", "/careers"],
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b rule bg-obsidian/90 backdrop-blur-xl">
      <div className="container-shell flex h-[76px] items-center justify-between">
        <Link href="/" aria-label="NUVREN home" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="grid h-8 w-8 place-items-center border border-silver/30 font-display text-sm font-bold text-pearl">N</span>
          <span className="font-display text-[15px] font-semibold tracking-[.19em]">NUVREN</span>
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
          {links.map(([label, href]) => (
            <Link key={href} href={href} className="text-[12px] text-silver/75 transition hover:text-pearl">{label}</Link>
          ))}
        </nav>
        <Link href="/contact" className="button-secondary hidden min-h-[40px] px-4 text-xs sm:inline-flex">
          Let&apos;s talk <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
        <button
          type="button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen(!open)}
          className="grid h-10 w-10 place-items-center border border-silver/20 text-pearl lg:hidden"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {open && (
        <nav id="mobile-navigation" aria-label="Mobile navigation" className="border-t rule bg-obsidian px-5 pb-5 pt-3 lg:hidden">
          {links.map(([label, href]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className="block border-b rule py-3 text-sm text-silver">
              {label}
            </Link>
          ))}
          <Link href="/contact" onClick={() => setOpen(false)} className="button-primary mt-4 w-full">
            Get in touch <ArrowUpRight size={15} />
          </Link>
        </nav>
      )}
    </header>
  );
}
