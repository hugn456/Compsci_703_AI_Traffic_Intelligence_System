import PageHeader from "@/components/PageHeader";

export default function ProblemPage() {
  return (
    <>
      <PageHeader eyebrow="Problem" title="Quy Nhon traffic is a safety and tourism problem" description="The project frames traffic congestion, violations, and incidents as a local smart-city challenge linked to tourism experience and public safety." />
      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-16 md:grid-cols-3 lg:px-8">
        {["Tourism growth increases road pressure", "Congestion creates economic loss", "Automated decisions need public trust"].map((title) => (
          <div key={title} className="app-card rounded-3xl p-7 transition hover:-translate-y-1 hover:shadow-glow">
            <h2 className="text-2xl font-black text-ink">{title}</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">The website prototype focuses on monitoring first, then evidence-based review, rather than automatic punishment.</p>
          </div>
        ))}
      </section>
    </>
  );
}
