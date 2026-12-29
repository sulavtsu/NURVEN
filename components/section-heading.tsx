import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  description,
  light = false,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  light?: boolean;
}) {
  return (
    <div className="max-w-3xl">
      <p className={`eyebrow mb-5 ${light ? "text-slate-500" : ""}`}>{eyebrow}</p>
      <h2 className={`section-title ${light ? "text-obsidian" : "text-pearl"}`}>{title}</h2>
      {description && <p className={`mt-5 max-w-2xl text-base leading-7 ${light ? "text-slate-600" : "text-silver/65"}`}>{description}</p>}
    </div>
  );
}
