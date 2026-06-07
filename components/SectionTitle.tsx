type SectionTitleProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  center?: boolean;
};

export default function SectionTitle({ eyebrow, title, description, center }: SectionTitleProps) {
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      {eyebrow ? (
        <p className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-lagoon">
          <span className="h-2 w-2 rounded-full bg-coast" />
          {eyebrow}
        </p>
      ) : null}
      <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight text-navy md:text-5xl">{title}</h2>
      {description ? <p className="mt-5 text-lg font-medium leading-8 text-slate-600">{description}</p> : null}
    </div>
  );
}
