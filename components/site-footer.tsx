"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { usePathname } from "next/navigation";

const footerLinks = [
  { heading: "Explore", links: [["About", "/about"], ["Divisions", "/divisions"], ["Services", "/services"], ["Portfolio", "/projects"], ["Case studies", "/case-studies"], ["NUVREN Labs", "/labs"]] },
  { heading: "Perspectives", links: [["Solutions", "/solutions"], ["Research", "/research"], ["Careers", "/careers"], ["Contact", "/contact"]] },
  { heading: "Legal", links: [["Privacy policy", "/privacy"], ["Terms of service", "/terms"]] },
];

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="border-t rule bg-[#070a0f]">
      <div className="container-shell py-14 md:py-20">
        <div className="grid gap-12 border-b rule pb-12 md:grid-cols-[1.35fr_2fr] md:pb-16">
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/nuvren-logo-horizontal.png"
                alt="NUVREN"
                width={641}
                height={154}
                className="h-14 w-auto max-w-full object-contain"
              />
            </Link>
            <p className="mt-5 max-w-xs font-display text-[23px] leading-[1.15] tracking-tight text-pearl/90">Engineering tomorrow.<br /><span className="text-silver/45">Intelligence beyond.</span></p>
            <Link href="/contact" className="mt-7 inline-flex items-center gap-2 text-sm text-pearl hover:text-silver">
              Start a conversation <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {footerLinks.map((group) => (
              <div key={group.heading}>
                <h2 className="eyebrow mb-5">{group.heading}</h2>
                <ul className="space-y-3">
                  {group.links.map(([label, href]) => (
                    <li key={href}><Link className="text-[13px] text-silver/65 transition hover:text-pearl" href={href}>{label}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-3 pt-6 text-[11px] text-silver/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} NUVREN. All rights reserved.</p>
          <p>Founded in Nepal. Building with a global perspective.</p>
        </div>
      </div>
    </footer>
  );
}
