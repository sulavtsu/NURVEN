import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const footerLinks = [
  { heading: "Explore", links: [["About", "/about"], ["Divisions", "/divisions"], ["Services", "/services"], ["Projects", "/projects"]] },
  { heading: "Perspectives", links: [["Solutions", "/solutions"], ["Research", "/research"], ["Careers", "/careers"], ["Contact", "/contact"]] },
  { heading: "Legal", links: [["Privacy policy", "/privacy"], ["Terms of service", "/terms"]] },
];

export function SiteFooter() {
  return (
    <footer className="border-t rule bg-[#080c12]">
      <div className="container-shell py-16">
        <div className="grid gap-12 border-b rule pb-14 md:grid-cols-[1.4fr_2fr]">
          <div>
            <Link href="/" className="font-display text-lg font-semibold tracking-[.2em]">NUVREN</Link>
            <p className="mt-4 max-w-xs text-sm leading-7 text-silver/60">Engineering Tomorrow.<br />Intelligence Beyond.</p>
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
