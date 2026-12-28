export default function Loading() {
  return <div role="status" aria-label="Loading page" className="container-shell flex min-h-[60vh] items-center py-24">
    <div className="animate-pulse"><span className="eyebrow">NUVREN</span><div className="mt-6 h-12 w-72 bg-silver/10" /><div className="mt-4 h-4 w-96 max-w-full bg-silver/10" /></div>
  </div>;
}
