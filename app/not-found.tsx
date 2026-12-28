import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return <section className="container-shell flex min-h-[70vh] flex-col items-start justify-center py-24">
    <p className="eyebrow">404 / Not found</p>
    <h1 className="display-title mt-6">This page<br />is elsewhere.</h1>
    <p className="mt-6 max-w-md text-sm leading-7 text-silver/60">The address may have changed, or the page may not exist. Let’s get you back to solid ground.</p>
    <Link href="/" className="button-secondary mt-8"><ArrowLeft size={15} /> Return home</Link>
  </section>;
}
