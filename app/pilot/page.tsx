import PageHeader from "@/components/PageHeader";
import { pilotMetrics, pilotValidationPlan } from "@/data/mockTrafficEvents";

export default function PilotPage() {
  return (
    <>
      <PageHeader eyebrow="Pilot Plan" title="Test in simulation before real deployment" description="The rollout starts small, measures outcomes clearly, and keeps humans in the loop for trust." />
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {pilotMetrics.map((metric) => (
            <div key={metric.label} className="app-card rounded-3xl p-6 transition hover:-translate-y-1 hover:shadow-glow">
              <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-coast">{metric.label}</p>
              <p className="mt-4 text-2xl font-black text-ink">{metric.target}</p>
              <p className="mt-4 text-sm leading-7 text-slate-600">{metric.detail}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 app-card overflow-hidden rounded-[2rem]">
          <div className="grid lg:grid-cols-[0.75fr_1.25fr]">
            <div className="bg-gradient-to-br from-ink via-slate-900 to-coast p-8 text-white">
              <p className="text-sm font-black uppercase tracking-[0.26em] text-teal-200">Validation dashboard</p>
              <h2 className="mt-4 text-4xl font-black leading-tight">Pilot proof before city-wide rollout</h2>
              <p className="mt-5 text-sm font-semibold leading-7 text-slate-200">
                The project becomes more credible when each claim is connected to a measurable pilot outcome rather than only a conceptual architecture.
              </p>
            </div>
            <div className="grid gap-4 p-6 md:grid-cols-2">
              {pilotValidationPlan.map((item) => (
                <div key={item.metric} className="rounded-3xl border border-slate-200 bg-white p-5">
                  <p className="text-sm font-black text-ink">{item.metric}</p>
                  <p className="mt-3 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Target</p>
                  <p className="mt-1 text-sm font-bold text-coast">{item.target}</p>
                  <p className="mt-3 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Measurement</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{item.method}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
