import CivicIcon from "@/components/CivicIcon";
import PageHeader from "@/components/PageHeader";
import SectionTitle from "@/components/SectionTitle";
import StakeholderValidationPanel from "@/components/StakeholderValidationPanel";
import {
  competitorMatrix,
  feedbackIntegration,
  marketSizing,
  needEvidence,
  payerEvidence,
  pilotKpis,
  rubricAreas,
  technicalStack,
} from "@/data/assessmentEvidence";

export default function AssessmentPage() {
  return (
    <>
      <PageHeader
        eyebrow="Assessment evidence pack"
        title="Rubric-ready proof for the final project evaluation"
        description="This page turns the prototype into a marking-friendly submission: it maps feedback to improvements, quantifies the need and market, and explains the AGI-style technical architecture behind the dashboard."
      />

      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="grid gap-5 lg:grid-cols-3">
          {rubricAreas.map((area) => (
            <article key={area.label} className="app-card rounded-[2rem] p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-lagoon shadow-sm">
                  <CivicIcon name={area.icon} className="h-6 w-6" />
                </div>
                <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-black text-white">{area.points}</span>
              </div>
              <h2 className="mt-5 text-2xl font-black text-ink">{area.label}</h2>
              <p className="mt-3 text-sm font-semibold leading-6 text-slate-600">{area.focus}</p>
              <div className="mt-5 space-y-3">
                {area.appEvidence.map((item) => (
                  <div key={item} className="flex gap-3 rounded-2xl bg-slate-50 p-3 text-sm font-bold leading-6 text-slate-700">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-coast" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 lg:px-8">
        <SectionTitle
          eyebrow="1. Integration of Feedback"
          title="Clear mapping from critique to implemented product change"
          description="This table is designed for the marker: each row shows the feedback source, the original concern, and where the current app demonstrates the improvement."
        />
        <div className="mt-8 overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-soft">
          <div className="grid bg-slate-900 px-5 py-4 text-xs font-black uppercase tracking-[0.18em] text-white lg:grid-cols-[0.8fr_1.4fr_1.5fr_1fr_0.8fr]">
            <p>Feedback</p>
            <p>Critique</p>
            <p>Current improvement</p>
            <p>Where to see it</p>
            <p>Status</p>
          </div>
          {feedbackIntegration.map((row, index) => (
            <div key={row.source} className={`grid gap-4 px-5 py-5 text-sm lg:grid-cols-[0.8fr_1.4fr_1.5fr_1fr_0.8fr] ${index % 2 === 0 ? "bg-white" : "bg-slate-50"}`}>
              <p className="font-black text-ink">{row.source}</p>
              <p className="font-semibold leading-6 text-slate-600">{row.critique}</p>
              <p className="font-semibold leading-6 text-slate-700">{row.implemented}</p>
              <p className="font-bold leading-6 text-coast">{row.visibleIn}</p>
              <p><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700 ring-1 ring-emerald-200">{row.status}</span></p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 lg:px-8">
        <SectionTitle
          eyebrow="2. Need and Market Validation"
          title="Evidence that the problem is real and commercially meaningful"
          description="The app now includes a quantitative need story, a public-sector payer story, market sizing assumptions, and a place to record real stakeholder validation notes."
        />

        <div className="mt-8 grid gap-5 lg:grid-cols-5">
          {needEvidence.map((item) => (
            <article key={item.metric} className="rounded-[1.6rem] border border-blue-100 bg-blue-50/60 p-5">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-lagoon">{item.metric}</p>
              <h3 className="mt-3 text-2xl font-black text-ink">{item.value}</h3>
              <p className="mt-3 text-sm font-semibold leading-6 text-slate-600">{item.detail}</p>
            </article>
          ))}
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {marketSizing.map((item) => (
            <article key={item.label} className="app-card rounded-[2rem] p-6">
              <div className="flex items-start justify-between gap-4">
                <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-black text-white">{item.label}</span>
                <CivicIcon name="chart" className="h-6 w-6 text-coast" />
              </div>
              <h3 className="mt-5 text-xl font-black text-ink">{item.title}</h3>
              <p className="mt-3 text-4xl font-black text-coast">{item.value}</p>
              <p className="mt-4 rounded-2xl bg-slate-50 p-3 text-sm font-black text-slate-700">{item.formula}</p>
              <p className="mt-4 text-sm font-semibold leading-6 text-slate-600">{item.note}</p>
            </article>
          ))}
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {payerEvidence.map((item) => (
            <article key={item.payer} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-ink">
                <CivicIcon name="scale" className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-xl font-black text-ink">{item.payer}</h3>
              <p className="mt-3 text-sm font-semibold leading-6 text-slate-600">{item.budgetLogic}</p>
              <div className="mt-5 rounded-2xl bg-orange-50 p-4 text-sm font-bold leading-6 text-orange-800">
                Proof to collect: {item.proofNeeded}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 lg:px-8">
        <StakeholderValidationPanel />
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 lg:px-8">
        <SectionTitle
          eyebrow="Competitive analysis"
          title="Why this is different from existing traffic monitoring"
          description="The assessment asks who else is solving the problem. This matrix frames competitors by category and shows the project's defensible difference."
        />
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {competitorMatrix.map((item) => (
            <article key={item.competitor} className="app-card rounded-[2rem] p-6">
              <h3 className="text-xl font-black text-ink">{item.competitor}</h3>
              <div className="mt-5 grid gap-3 md:grid-cols-3">
                <div className="rounded-2xl bg-emerald-50 p-4">
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-700">Strength</p>
                  <p className="mt-2 text-sm font-semibold leading-6 text-slate-700">{item.strength}</p>
                </div>
                <div className="rounded-2xl bg-red-50 p-4">
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-red-700">Weakness</p>
                  <p className="mt-2 text-sm font-semibold leading-6 text-slate-700">{item.weakness}</p>
                </div>
                <div className="rounded-2xl bg-blue-50 p-4">
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-lagoon">Our edge</p>
                  <p className="mt-2 text-sm font-semibold leading-6 text-slate-700">{item.differentiation}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 lg:px-8">
        <SectionTitle
          eyebrow="3. Technical Implementation: AGI Systems"
          title="Agentic traffic intelligence architecture"
          description="The page explains the current prototype honestly while showing how it would become a production-grade edge/cloud AGI-style traffic system."
        />
        <div className="mt-8 grid gap-5">
          {technicalStack.map((stage) => (
            <article key={stage.stage} className="app-card grid gap-5 rounded-[2rem] p-6 lg:grid-cols-[0.7fr_1.2fr_1.2fr_1fr] lg:items-center">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-lagoon shadow-sm">
                  <CivicIcon name={stage.icon} className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-black text-ink">{stage.stage}</h3>
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">Current prototype</p>
                <p className="mt-2 text-sm font-semibold leading-6 text-slate-700">{stage.current}</p>
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">Production deployment</p>
                <p className="mt-2 text-sm font-semibold leading-6 text-slate-700">{stage.production}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-black uppercase tracking-[0.18em] text-coast">Why chosen</p>
                <p className="mt-2 text-sm font-bold leading-6 text-slate-700">{stage.why}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20 lg:px-8">
        <div className="app-card overflow-hidden rounded-[2rem]">
          <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
            <div className="bg-slate-950 p-8 text-white">
              <p className="text-sm font-black uppercase tracking-[0.28em] text-teal-200">Pilot proof metrics</p>
              <h2 className="mt-4 text-4xl font-black leading-tight">How the project proves impact before city-wide deployment</h2>
              <p className="mt-5 text-sm font-semibold leading-7 text-slate-200">
                These KPIs convert the idea into measurable public-sector value. They also answer the feedback asking for clearer rollout and validation.
              </p>
            </div>
            <div className="grid gap-4 p-8 md:grid-cols-2">
              {pilotKpis.map((item) => (
                <article key={item.label} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-coast">{item.label}</p>
                  <h3 className="mt-3 text-3xl font-black text-ink">{item.target}</h3>
                  <p className="mt-3 text-sm font-semibold leading-6 text-slate-600">{item.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
