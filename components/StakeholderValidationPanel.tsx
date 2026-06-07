"use client";

import { useEffect, useMemo, useState } from "react";

type Insight = {
  id: string;
  stakeholder: string;
  painPoint: string;
  willingness: string;
  evidence: string;
};

const STORAGE_KEY = "traffic-stakeholder-validation-v1";

const starterInsights: Insight[] = [
  {
    id: "transport-dept-template",
    stakeholder: "Transport department / city authority",
    painPoint: "Need to reduce congestion at high-impact intersections without sending every camera frame to cloud AI.",
    willingness: "Likely payer if pilot proves measurable congestion reduction and officer workload reduction.",
    evidence: "Validate through meeting notes, pilot budget range, or written interest from a city transport office.",
  },
  {
    id: "traffic-police-template",
    stakeholder: "Traffic police / incident response officer",
    painPoint: "Needs clear incident priority, screenshot context, and recommended dispatch action instead of black-box AI output.",
    willingness: "Strong operational value if alerts are accurate and do not create false enforcement pressure.",
    evidence: "Validate through interview notes about review workflow, false alerts, and what evidence officers need.",
  },
  {
    id: "tourism-template",
    stakeholder: "Tourism business / hotel / event organiser",
    painPoint: "Traffic delay and road incidents reduce visitor satisfaction during tourist peaks and events.",
    willingness: "Indirect payer through city tourism or economic development budget, not usually a direct software buyer.",
    evidence: "Validate with quotes from tourism stakeholders about visitor delay, complaints, and event traffic pain.",
  },
];

function readInsights() {
  if (typeof window === "undefined") return starterInsights;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) return starterInsights;
  try {
    const parsed = JSON.parse(stored) as Insight[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : starterInsights;
  } catch {
    return starterInsights;
  }
}

export default function StakeholderValidationPanel() {
  const [insights, setInsights] = useState<Insight[]>(starterInsights);
  const [stakeholder, setStakeholder] = useState("");
  const [painPoint, setPainPoint] = useState("");
  const [willingness, setWillingness] = useState("");
  const [evidence, setEvidence] = useState("");

  useEffect(() => {
    setInsights(readInsights());
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(insights));
  }, [insights]);

  const completedCount = useMemo(() => insights.filter((item) => !item.id.includes("template")).length, [insights]);

  function addInsight() {
    if (!stakeholder.trim() || !painPoint.trim()) return;
    setInsights((current) => [
      {
        id: `${Date.now()}`,
        stakeholder: stakeholder.trim(),
        painPoint: painPoint.trim(),
        willingness: willingness.trim() || "Not recorded yet",
        evidence: evidence.trim() || "Add interview quote, meeting note, email, or survey response.",
      },
      ...current,
    ]);
    setStakeholder("");
    setPainPoint("");
    setWillingness("");
    setEvidence("");
  }

  function removeInsight(id: string) {
    setInsights((current) => current.filter((item) => item.id !== id));
  }

  function resetTemplates() {
    setInsights(starterInsights);
  }

  return (
    <div className="app-card rounded-[2rem] p-7">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.28em] text-coast">Stakeholder engagement</p>
          <h2 className="mt-3 text-3xl font-black text-ink">Primary research validation log</h2>
          <p className="mt-3 max-w-3xl text-sm font-semibold leading-7 text-slate-600">
            Use this section to record real interview evidence. The starter rows are validation targets, not proof. Replace them with actual notes before final submission.
          </p>
        </div>
        <div className="rounded-3xl bg-slate-50 px-5 py-4 text-center">
          <p className="text-3xl font-black text-coast">{completedCount}</p>
          <p className="mt-1 text-xs font-black uppercase tracking-[0.18em] text-slate-500">Real notes saved</p>
        </div>
      </div>

      <div className="mt-7 grid gap-4 lg:grid-cols-4">
        <input
          value={stakeholder}
          onChange={(event) => setStakeholder(event.target.value)}
          placeholder="Stakeholder interviewed"
          className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
        />
        <input
          value={painPoint}
          onChange={(event) => setPainPoint(event.target.value)}
          placeholder="Main pain point"
          className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
        />
        <input
          value={willingness}
          onChange={(event) => setWillingness(event.target.value)}
          placeholder="Willingness-to-pay signal"
          className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
        />
        <button
          type="button"
          onClick={addInsight}
          className="rounded-2xl bg-ink px-5 py-3 text-sm font-black text-white transition hover:bg-slate-800"
        >
          Add validation note
        </button>
      </div>
      <textarea
        value={evidence}
        onChange={(event) => setEvidence(event.target.value)}
        placeholder="Evidence source: quote, interview date, meeting note, email, survey result, or observed workflow."
        className="mt-4 min-h-24 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
      />

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {insights.map((item) => {
          const template = item.id.includes("template");
          return (
            <article key={item.id} className={`rounded-3xl border p-5 ${template ? "border-dashed border-slate-300 bg-slate-50" : "border-teal-100 bg-teal-50/50"}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className={`text-xs font-black uppercase tracking-[0.2em] ${template ? "text-slate-500" : "text-coast"}`}>{template ? "Validation target" : "Interview evidence"}</p>
                  <h3 className="mt-2 text-lg font-black text-ink">{item.stakeholder}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => removeInsight(item.id)}
                  className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-500 shadow-sm transition hover:text-red-700"
                >
                  Remove
                </button>
              </div>
              <p className="mt-4 text-xs font-black uppercase tracking-[0.18em] text-slate-500">Pain point</p>
              <p className="mt-1 text-sm font-semibold leading-6 text-slate-700">{item.painPoint}</p>
              <p className="mt-4 text-xs font-black uppercase tracking-[0.18em] text-slate-500">Willingness signal</p>
              <p className="mt-1 text-sm font-semibold leading-6 text-slate-700">{item.willingness}</p>
              <p className="mt-4 text-xs font-black uppercase tracking-[0.18em] text-slate-500">Evidence</p>
              <p className="mt-1 text-sm font-semibold leading-6 text-slate-700">{item.evidence}</p>
            </article>
          );
        })}
      </div>

      <button type="button" onClick={resetTemplates} className="mt-5 text-sm font-black text-coast underline underline-offset-4">
        Reset starter validation targets
      </button>
    </div>
  );
}
