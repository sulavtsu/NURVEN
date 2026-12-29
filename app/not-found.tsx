import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return <section className="relative flex min-h-[70vh] flex-col justify-center overflow-hidden border-b rule">
    <div aria-hidden="true" className="grid-surface absolute inset-0 opacity-60" />
    <div className="container-shell relative">
    <p className="eyebrow">404 / Page not found</p>
    <h1 className="display-title mt-6">This page<br /><span className="text-silver/45">is elsewhere.</span></h1>
    <p className="mt-7 max-w-md text-sm leading-7 text-silver/60">The address may have changed, or the page may not exist. Let’s get you back to solid ground.</p>
    <Link href="/" className="button-secondary mt-8"><ArrowLeft size={15} /> Return home</Link>
    </div>
  </section>;
}
