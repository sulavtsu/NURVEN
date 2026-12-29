import Link from "next/link";
import { ArrowUpRight, BrainCircuit, Boxes, Compass, FlaskConical, Layers3, Network, Workflow } from "lucide-react";

const iconMap = { brain: BrainCircuit, systems: Boxes, digital: Compass, labs: FlaskConical, platform: Layers3, network: Network, workflow: Workflow };
export type Feature = { title: string; description: string; icon: keyof typeof iconMap; href?: string; tag?: string; image?: string };

export function FeatureGrid({ items, columns = 2 }: { items: Feature[]; columns?: 2 | 3 | 4 }) {
  const grid = columns === 4 ? "lg:grid-cols-4" : columns === 3 ? "md:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-2";
  return (
    <div className={`grid gap-px border rule bg-[rgba(199,210,223,.12)] ${grid}`}>
      {items.map((item, index) => {
        const Icon = iconMap[item.icon];
        return (
          <article key={item.title} className="group min-h-64 bg-obsidian p-7 transition-colors duration-300 hover:bg-[#111a27] md:p-8">
            <div className="flex items-start justify-between">
              <Icon size={20} strokeWidth={1.4} className="text-silver/80" aria-hidden="true" />
              <span className="font-mono text-[10px] text-silver/35">0{index + 1}</span>
            </div>
            {item.tag && <p className="eyebrow mt-9 !text-[9px]">{item.tag}</p>}
            <h3 className="mt-8 font-display text-xl tracking-[-.03em] transition-transform duration-300 group-hover:translate-x-1">{item.title}</h3>
            <p className="mt-3 max-w-sm text-sm leading-6 text-silver/60">{item.description}</p>
            {item.href && <Link href={item.href} aria-label={`Learn more about ${item.title}`} className="mt-6 inline-flex items-center gap-2 text-xs text-silver/75 hover:text-pearl">Explore <ArrowUpRight size={14} /></Link>}
          </article>
        );
      })}
    </div>
  );
}
