import PageHeader from "@/components/PageHeader";
import SectionTitle from "@/components/SectionTitle";
import CivicIcon from "@/components/CivicIcon";
import { advancementModules, causalConsensusSteps, nudgingActions, simulationScenarios } from "@/data/advancedModules";

const statusClasses = {
  Prototype: "bg-sky-100 text-sky-700 ring-sky-200",
  "Ready for pilot": "bg-emerald-100 text-emerald-700 ring-emerald-200",
  "Future backend": "bg-purple-100 text-purple-700 ring-purple-200",
};

export default function AdvancementsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Advancements"
        title="From traffic detection to city intelligence"
        description="These additions turn the prototype into a stronger smart-city system: causal cross-checking, proactive guidance, simulation-first testing, and appeal-ready evidence."
      />

      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <SectionTitle
          eyebrow="New advanced modules"
          title="Improvements added from the proposal and peer feedback"
          description="The goal is to move beyond object detection and show how the system would reason, prevent, explain, and improve over time."
        />

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {advancementModules.map((module) => (
            <article key={module.title} className="app-card overflow-hidden rounded-[2rem] p-6 transition hover:-translate-y-1 hover:shadow-glow">
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-lagoon shadow-sm">
                  <CivicIcon name={module.icon} className="h-6 w-6" />
                </div>
                <span className={`rounded-full px-3 py-1 text-[11px] font-black ring-1 ${statusClasses[module.status]}`}>{module.status}</span>
              </div>
              <h2 className="mt-6 text-2xl font-black leading-tight text-ink">{module.title}</h2>
              <p className="mt-4 text-sm font-semibold leading-6 text-slate-500">Current gap</p>
              <p className="mt-1 text-sm leading-7 text-slate-600">{module.problem}</p>
              <p className="mt-4 text-sm font-semibold leading-6 text-coast">Advancement</p>
              <p className="mt-1 text-sm leading-7 text-slate-700">{module.upgrade}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {module.evidence.map((item) => (
                  <span key={item} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">{item}</span>
                ))}
              </div>
              <div className="mt-5 rounded-3xl bg-gradient-to-br from-ink to-coast p-4 text-white">
                <p className="text-xs font-black uppercase tracking-[0.2em] text-teal-100">Expected output</p>
                <p className="mt-2 text-sm font-semibold leading-6">{module.output}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="app-card rounded-[2rem] p-7">
            <p className="text-sm font-black uppercase tracking-[0.28em] text-coast">Causal consensus engine</p>
            <h2 className="mt-3 text-3xl font-black text-ink">How one suspected case becomes multi-camera evidence</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-5">
              {causalConsensusSteps.map((item, index) => (
                <div key={item.step} className="relative rounded-3xl border border-teal-100 bg-teal-50/50 p-4">
                  <p className="text-3xl font-black text-teal-200">{index + 1}</p>
                  <h3 className="mt-4 text-base font-black text-ink">{item.step}</h3>
                  <p className="mt-2 text-xs font-semibold leading-5 text-slate-600">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="app-card rounded-[2rem] p-7">
            <p className="text-sm font-black uppercase tracking-[0.28em] text-safety">Semantic nudging</p>
            <h2 className="mt-3 text-3xl font-black text-ink">Proactive guidance instead of only fines</h2>
            <div className="mt-6 space-y-3">
              {nudgingActions.map((action) => (
                <div key={action.label} className="flex items-center gap-4 rounded-3xl border border-orange-100 bg-orange-50/70 p-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-orange-100 bg-white text-safety shadow-sm"><CivicIcon name={action.icon} className="h-5 w-5" /></div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-700">{action.label}</p>
                    <p className="mt-1 text-sm font-bold text-slate-700">{action.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20 lg:px-8">
        <div className="app-card overflow-hidden rounded-[2rem]">
          <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
            <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 p-8 text-white">
              <p className="text-sm font-black uppercase tracking-[0.28em] text-teal-200">Simulation-first deployment</p>
              <h2 className="mt-4 text-4xl font-black leading-tight">Digital twin test bench</h2>
              <p className="mt-5 text-sm font-semibold leading-7 text-slate-200">
                Before the system controls signals or recommends enforcement, it should replay difficult traffic scenarios and check whether the AI, human review threshold, and evidence record behave safely.
              </p>
              <div className="mt-8 grid grid-cols-2 gap-3 text-center text-xs">
                <div className="rounded-2xl bg-white/10 p-4"><p className="text-2xl font-black">85%</p><p className="mt-1 text-teal-100">review gate</p></div>
                <div className="rounded-2xl bg-white/10 p-4"><p className="text-2xl font-black">4</p><p className="mt-1 text-teal-100">stress tests</p></div>
              </div>
            </div>
            <div className="p-8">
              <div className="grid gap-4 md:grid-cols-2">
                {simulationScenarios.map((scenario) => (
                  <div key={scenario.name} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg font-black text-ink">{scenario.name}</h3>
                      <span className={`rounded-full px-3 py-1 text-xs font-black ${scenario.risk === "High" ? "bg-red-100 text-red-700" : "bg-orange-100 text-orange-700"}`}>{scenario.risk}</span>
                    </div>
                    <p className="mt-4 text-sm font-semibold leading-6 text-slate-600">{scenario.result}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 rounded-3xl bg-slate-50 p-5">
                <p className="text-sm font-black text-ink">Why this matters</p>
                <p className="mt-2 text-sm leading-7 text-slate-600">
                  This makes the project safer and more realistic because the system can be tested on rare but serious cases before real-world deployment.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
