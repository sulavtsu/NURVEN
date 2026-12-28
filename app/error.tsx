"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("Page rendering error:", error); }, [error]);
  return <section className="container-shell flex min-h-[70vh] flex-col items-start justify-center py-24">
    <p className="eyebrow">Something went wrong</p>
    <h1 className="mt-5 font-display text-4xl">We couldn’t load this page.</h1>
    <p className="mt-4 max-w-lg text-sm leading-7 text-silver/60">Please try again. If the problem continues, return home and start from there.</p>
    <div className="mt-8 flex gap-3"><button onClick={() => reset()} className="button-primary"><RefreshCw size={14} /> Try again</button><Link href="/" className="button-secondary">Return home</Link></div>
  </section>;
}
