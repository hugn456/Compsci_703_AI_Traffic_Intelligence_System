import PageHeader from "@/components/PageHeader";
import SectionTitle from "@/components/SectionTitle";
import Link from "next/link";
import { advancementModules } from "@/data/advancedModules";

const steps = [
  ["01", "YOLO-style edge detection", "Lightweight object detection handles normal city-scale camera monitoring."],
  ["02", "Suspicious clip filtering", "Only complex scenes or abnormal movement patterns go to heavier reasoning."],
  ["03", "GNN relationship layer", "Road users become graph nodes so the system can reason about movement relationships."],
  ["04", "VLM explanation", "Complex scenes receive a written explanation instead of a black-box yes/no decision."],
  ["05", "Human review", "Borderline cases and fine recommendations are reviewed before any final action."],
];

export default function ArchitecturePage() {
  return (
    <>
      <PageHeader eyebrow="Architecture" title="Hybrid AI traffic reasoning pipeline" description="The system stays lean by using edge detection first and deeper reasoning only when a scene becomes complex." />
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <SectionTitle title="Technical flow" description="This page explains the AI logic behind the map dashboard." />
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-5">
          {steps.map(([num, title, body]) => (
            <div key={num} className="app-card rounded-3xl p-6 transition hover:-translate-y-1 hover:shadow-glow">
              <p className="text-4xl font-black text-teal-100">{num}</p>
              <h2 className="mt-8 text-xl font-black text-ink">{title}</h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">{body}</p>
            </div>
          ))}
        </div>
        <div className="mt-12 rounded-[2rem] border border-teal-100 bg-gradient-to-br from-teal-50 via-white to-sky-50 p-6 shadow-soft">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.26em] text-coast">Advanced extension</p>
              <h2 className="mt-3 text-3xl font-black text-ink">Next modules added to the prototype</h2>
              <p className="mt-3 max-w-3xl text-sm font-medium leading-7 text-slate-600">
                The newer version adds causal consensus, semantic nudging, digital twin simulation, context fusion, appeal-ready audit records, and pilot KPI monitoring.
              </p>
            </div>
            <Link href="/advancements" className="rounded-full bg-ink px-5 py-3 text-sm font-black text-white shadow-soft transition hover:bg-slate-800">
              Open advancements
            </Link>
          </div>
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {advancementModules.slice(0, 6).map((module) => (
              <div key={module.title} className="rounded-3xl bg-white/80 p-4 ring-1 ring-slate-200">
                <p className="text-2xl">{module.icon}</p>
                <p className="mt-2 text-sm font-black text-ink">{module.title}</p>
                <p className="mt-1 text-xs font-semibold text-slate-500">{module.status}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
