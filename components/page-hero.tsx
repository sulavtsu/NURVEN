export function PageHero({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <section className="relative overflow-hidden border-b rule py-20 md:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute -right-36 -top-56 h-[580px] w-[580px] rounded-full border border-silver/10">
        <div className="absolute inset-12 rounded-full border border-silver/10" />
        <div className="absolute inset-28 rounded-full border border-silver/10" />
      </div>
      <div className="container-shell relative">
        <p className="eyebrow mb-6">{eyebrow}</p>
        <h1 className="display-title max-w-5xl">{title}</h1>
        <p className="mt-7 max-w-2xl text-base leading-8 text-silver/65 md:text-lg">{intro}</p>
      </div>
    </section>
  );
}
