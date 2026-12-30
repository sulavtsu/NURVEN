export function PageHero({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <section className="relative overflow-hidden border-b rule">
      <div aria-hidden="true" className="grid-surface absolute inset-0 opacity-55" />
      <div aria-hidden="true" className="absolute right-[-18vw] top-[-20vw] h-[48vw] min-h-[420px] w-[48vw] min-w-[420px] rounded-full border border-silver/[0.08]" />
      <div aria-hidden="true" className="absolute right-[-11vw] top-[-13vw] h-[34vw] min-h-[300px] w-[34vw] min-w-[300px] rounded-full border border-silver/[0.07]" />
      <div className="container-shell relative min-h-[420px] py-20 md:min-h-[510px] md:py-24">
        <div className="rise-in max-w-[980px]">
          <p className="eyebrow mb-7 flex items-center gap-3"><span className="h-px w-8 bg-signal/70" /> {eyebrow}</p>
          <h1 className="page-title max-w-5xl">{title}</h1>
          <p className="content-copy mt-7 max-w-2xl text-[15px] leading-7 text-silver/65 md:mt-8 md:text-lg md:leading-8">{intro}</p>
        </div>
      </div>
    </section>
  );
}
