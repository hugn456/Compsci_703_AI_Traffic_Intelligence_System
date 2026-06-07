type PageHeaderProps = {
  eyebrow: string;
  title: string;
  description: string;
};

export default function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden border-b border-slate-200 bg-white">
      <div className="absolute inset-0 dashboard-grid opacity-60" />
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-navy via-lagoon to-coast" />
      <div className="relative mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-18">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-lagoon">
          <span className="h-2 w-2 rounded-full bg-coast" />
          {eyebrow}
        </div>
        <h1 className="mt-5 max-w-4xl text-4xl font-black leading-[1.02] tracking-tight text-navy md:text-6xl">{title}</h1>
        <p className="mt-6 max-w-3xl text-lg font-medium leading-8 text-slate-600">{description}</p>
      </div>
    </section>
  );
}
