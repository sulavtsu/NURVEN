"use client";

import { FormEvent, useState } from "react";
import { scoreAssessment, validateAssessmentAnswers, type AssessmentAnswers } from "@/lib/assessment/scoring";

const questions: { key: keyof AssessmentAnswers; title: string; low: string; high: string }[] = [
  { key: "maturity", title: "Technology planning", low: "Mostly reactive", high: "Planned and measured" },
  { key: "security", title: "Security readiness", low: "Ad hoc controls", high: "Managed and reviewed" },
  { key: "data", title: "Data confidence", low: "Data is fragmented", high: "Governed and actionable" },
  { key: "operations", title: "Operational resilience", low: "Manual and fragile", high: "Resilient and monitored" },
];

export function AssessmentForm() {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [score, setScore] = useState<ReturnType<typeof scoreAssessment> | null>(null);
  const [consent, setConsent] = useState(false);

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validated = validateAssessmentAnswers(answers);
    if (!validated || !consent) return;
    setScore(scoreAssessment(validated));
  }

  return (
    <section className="container-shell pb-20 md:pb-28">
      <form onSubmit={calculate} className="card-outline mx-auto max-w-4xl p-6 md:p-10">
        <p className="eyebrow">Version 1 · no identity details collected</p>
        <div className="mt-7 grid gap-7">
          {questions.map((question) => (
            <fieldset key={question.key} className="border-b rule pb-7">
              <legend className="font-display text-xl">{question.title}</legend>
              <div className="mt-4 grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((value) => (
                  <label key={value} className="cursor-pointer text-center">
                    <input
                      className="sr-only"
                      type="radio"
                      name={question.key}
                      value={value}
                      checked={answers[question.key] === value}
                      onChange={() => setAnswers((current) => ({ ...current, [question.key]: value }))}
                      required
                    />
                    <span className={`grid min-h-12 place-items-center border text-sm transition ${answers[question.key] === value ? "border-signal bg-signal text-obsidian" : "border-silver/15 bg-midnight text-silver"}`}>
                      {value}
                    </span>
                  </label>
                ))}
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-silver/45"><span>{question.low}</span><span>{question.high}</span></div>
            </fieldset>
          ))}
        </div>
        <label className="mt-7 flex items-start gap-3 text-sm leading-6 text-silver/65">
          <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} required className="mt-1 accent-[#b8f4d1]" />
          <span>I understand this is a preliminary assessment and that answers may be used only to show a directional report. No identity or contact details are collected.</span>
        </label>
        <button type="submit" className="button-primary mt-7">Generate report</button>
      </form>
      {score && (
        <div role="status" className="card-outline mx-auto mt-6 max-w-4xl p-6 md:p-10">
          <p className="eyebrow">Directional result</p>
          <h2 className="mt-3 font-display text-4xl">{score.level}</h2>
          <p className="mt-3 text-sm text-silver/65">Overall maturity score: {score.overall}/100</p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            {([
              ["Technology planning", score.maturity],
              ["Security readiness", score.security],
              ["Data confidence", score.data],
              ["Operational resilience", score.operations],
            ] as [string, number][]).map(([label, value]) => (
              <div key={label} className="border border-silver/10 p-4">
                <div className="flex justify-between text-sm"><span>{label}</span><span className="text-signal">{value}/100</span></div>
              </div>
            ))}
          </div>
          <p className="mt-7 text-xs leading-5 text-silver/50">This report does not constitute a diagnosis, audit, certification, or guarantee. It can help frame a consultation with an appropriate specialist.</p>
        </div>
      )}
    </section>
  );
}
