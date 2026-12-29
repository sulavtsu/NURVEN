"use client";

import { FormEvent, useRef, useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";

type Props = { career?: boolean; openings?: { id: string; title: string }[] };

export function ContactForm({ career = false, openings = [] }: Props) {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const idempotencyKey = useRef<{ value: string; fingerprint: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setMessage("");
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get("cv");
    const fingerprint = JSON.stringify([
      data.get("name"),
      data.get("email"),
      data.get("organization"),
      data.get("interest"),
      data.get("openingId"),
      data.get("areaOfInterest"),
      data.get("message"),
      file instanceof File ? [file.name, file.size, file.lastModified] : null,
    ]);
    if (!idempotencyKey.current || idempotencyKey.current.fingerprint !== fingerprint) {
      idempotencyKey.current = { value: crypto.randomUUID(), fingerprint };
    }
    data.set("idempotencyKey", idempotencyKey.current.value);
    try {
      const response = await fetch(career ? "/api/careers" : "/api/contact", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Something went wrong. Please try again.");
      setStatus("success");
      setMessage(result.referenceCode ? `${result.message} Reference: ${result.referenceCode}` : result.message);
      form.reset();
      idempotencyKey.current = null;
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  }

  if (status === "success") {
    return (
      <div role="status" className="card-outline p-8">
        <CheckCircle2 className="mb-5 text-silver" size={25} aria-hidden="true" />
        <h3 className="font-display text-xl">Received with thanks.</h3>
        <p className="mt-3 text-sm leading-6 text-silver/65">{message}</p>
        <button type="button" onClick={() => setStatus("idle")} className="mt-6 text-xs text-silver underline underline-offset-4">Send another</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5" encType="multipart/form-data">
      <div className="grid gap-5 sm:grid-cols-2">
        <label><span className="field-label">Your name *</span><input className="field" name="name" autoComplete="name" required maxLength={100} placeholder="Full name" /></label>
        <label><span className="field-label">Work email *</span><input className="field" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@company.com" /></label>
      </div>
      {career ? (
        <>
          {openings.length > 0 && <label><span className="field-label">Position (optional)</span>
            <select className="field" name="openingId" defaultValue="">
              <option value="">General interest</option>
              {openings.map((opening) => <option key={opening.id} value={opening.id}>{opening.title}</option>)}
            </select>
          </label>}
          <label><span className="field-label">Area of interest *</span>
            <select className="field" name="areaOfInterest" required defaultValue="">
              <option value="" disabled>Select an area</option>
              <option>Artificial intelligence</option><option>Software engineering</option><option>Digital strategy</option><option>Research and prototyping</option><option>Internship</option><option>Other</option>
            </select>
          </label>
          <label><span className="field-label">A little about you *</span><textarea className="field min-h-32 resize-y" name="message" required maxLength={3000} placeholder="Tell us what you are curious about and what you hope to contribute." /></label>
          <label className="block"><span className="field-label">CV or portfolio (PDF or DOCX, max 4 MB)</span><input className="block w-full text-xs text-silver/60 file:mr-3 file:border-0 file:bg-silver/10 file:px-3 file:py-2 file:text-silver" type="file" name="cv" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" /></label>
        </>
      ) : (
        <>
          <label><span className="field-label">Organization</span><input className="field" name="organization" autoComplete="organization" maxLength={200} placeholder="Company or organization (optional)" /></label>
          <label><span className="field-label">What can we help with? *</span>
            <select className="field" name="interest" required defaultValue="">
              <option value="" disabled>Select a conversation topic</option>
              <option>AI and intelligent systems</option><option>Software and platforms</option><option>Digital transformation</option><option>Research and prototyping</option><option>Careers and collaboration</option><option>Other</option>
            </select>
          </label>
          <label><span className="field-label">Your message *</span><textarea className="field min-h-36 resize-y" name="message" required maxLength={3000} placeholder="Share a little context about what you are looking to achieve." /></label>
        </>
      )}
      <div className="absolute left-[-10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label>Leave this field empty<input tabIndex={-1} autoComplete="off" name="website" /></label>
      </div>
      <p aria-live="polite" className={`min-h-5 text-xs ${status === "error" ? "text-rose-300" : "text-silver/65"}`}>{status === "error" ? message : ""}</p>
      <button className="button-primary min-w-44 disabled:cursor-wait disabled:opacity-60" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : career ? "Send application" : "Send message"} <ArrowRight size={15} aria-hidden="true" />
      </button>
      <p className="text-[11px] leading-5 text-silver/45">By submitting, you agree to our <a className="underline underline-offset-2" href="/privacy">Privacy Policy</a>. Please do not include sensitive personal information.</p>
    </form>
  );
}
