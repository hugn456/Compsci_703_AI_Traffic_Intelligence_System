import type { ReactNode } from "react";
import CivicIcon from "@/components/CivicIcon";
import ExpandableImageSlider from "@/components/ExpandableImageSlider";
import {
  agendaItems,
  feedbackMap,
  prototypePages,
  sourceNotes,
} from "@/data/proposalDeck";

function SlideShell({
  id,
  eyebrow,
  title,
  children,
  dark = false,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children: ReactNode;
  dark?: boolean;
}) {
  return (
    <section id={id} className={`min-h-screen scroll-mt-6 px-5 py-14 lg:px-10 ${dark ? "bg-slate-950 text-white" : "bg-slate-50 text-ink"}`}>
      <div className="mx-auto max-w-[1620px]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={`text-sm font-black uppercase tracking-[0.28em] ${dark ? "text-cyan-200" : "text-lagoon"}`}>{eyebrow}</p>
            <h2 className="mt-3 text-4xl font-black leading-tight tracking-tight md:text-6xl">{title}</h2>
          </div>
          <a
            href="#agenda"
            className={`rounded-full px-5 py-3 text-sm font-black shadow-soft transition ${dark ? "bg-white text-navy hover:bg-cyan-50" : "bg-navy text-white hover:bg-slate-800"}`}
          >
            Back to agenda
          </a>
        </div>
        {children}
      </div>
    </section>
  );
}

function PresentationNav() {
  const links = [
    { href: "#cover", label: "Cover" },
    { href: "#agenda", label: "Agenda" },
    { href: "#task1", label: "Task 1" },
    { href: "#task2", label: "Task 2" },
    { href: "#task3", label: "Task 3" },
    { href: "#closing", label: "Close" },
  ];

  return (
    <div className="fixed bottom-5 left-1/2 z-[900] hidden -translate-x-1/2 rounded-full border border-slate-200 bg-white/92 px-3 py-2 shadow-soft backdrop-blur-xl lg:flex">
      {links.map((link) => (
        <a key={link.href} href={link.href} className="rounded-full px-4 py-2 text-sm font-black text-slate-600 transition hover:bg-blue-50 hover:text-lagoon">
          {link.label}
        </a>
      ))}
    </div>
  );
}

function RubricTextBox({ text }: { text: string }) {
  const paragraphs = text.split("\n\n").filter(Boolean);

  return (
    <div className="mt-6 rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-blue-100">
      <div className="grid gap-4">
        {paragraphs.map((paragraph) => {
          const separatorIndex = paragraph.indexOf(":");
          const hasLeadLabel = separatorIndex > 0 && separatorIndex < 70;
          const leadLabel = hasLeadLabel ? paragraph.slice(0, separatorIndex + 1) : "";
          const detail = hasLeadLabel ? paragraph.slice(separatorIndex + 1).trim() : paragraph;

          return (
            <div key={paragraph} className="flex gap-4 rounded-2xl bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-5 ring-1 ring-blue-100">
              <span className="mt-3 flex h-4 w-4 shrink-0 rounded-full bg-lagoon shadow-[0_0_0_6px_rgba(14,116,144,0.12)]" />
              <p className="text-[1.32rem] font-normal leading-9 text-slate-700 md:text-[1.42rem]">
                {hasLeadLabel && <span className="font-black text-navy">{leadLabel} </span>}
                <span>{detail}</span>
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}


function PrototypeSlider() {
  return (
    <ExpandableImageSlider
      accent="red"
      fullSize
      label="First prototype evidence"
      title="Traditional OpenCV-style methods"
      description="The slider shows the first prototype before the project was improved into a traffic-intelligence workflow. Use Expand slide for presentation mode."
      slides={prototypePages.map((page) => ({
        src: page.src,
        label: page.label,
        detail: page.weakness,
      }))}
    />
  );
}

function ImageDeckSlider({
  label,
  title,
  description,
  slides,
  dark = false,
}: {
  label?: string;
  title?: string;
  description?: string;
  slides: { src: string; label: string }[];
  dark?: boolean;
}) {
  return <ExpandableImageSlider label={label} title={title} description={description} slides={slides} dark={dark} accent="teal" fullSize />;
}

const task2Slides = [
  { src: "/proposal/task2-slide1.png", label: "Task 2 Slide 1 - Market Size and TAM" },
  { src: "/proposal/task2-slide2.png", label: "Task 2 Slide 2 - Monetization and Proof of Concept" },
  { src: "/proposal/task2-slide3.png", label: "Task 2 Slide 3 - Evidence-Based Research" },
  { src: "/proposal/task2-slide4.png", label: "Task 2 Slide 4 - Stakeholder Engagement" },
  { src: "/proposal/task2-slide5.png", label: "Task 2 Slide 5 - Competitive Analysis" },
];

const task3Slides = [
  { src: "/proposal/task3-slide1.png", label: "Task 3 Slide 1 - AGI System Architecture" },
  { src: "/proposal/task3-slide2.png", label: "Task 3 Slide 2 - Why This AGI Approach" },
  { src: "/proposal/task3-slide3.png", label: "Task 3 Slide 3 - Deployment and System Workflow" },
];

export default function ProposalPage() {
  return (
    <main className="bg-slate-50 text-ink">
      <PresentationNav />

      <section id="cover" className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
        <img src="/proposal/home.jpg" alt="AI Traffic Intelligence System proposal cover" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/10 via-transparent to-slate-950/35" />
        <div className="relative z-10 flex min-h-screen items-end justify-center px-5 pb-10 lg:px-10">
          <div className="flex flex-wrap items-center justify-center gap-3 rounded-[2rem] border border-white/30 bg-white/12 px-5 py-4 shadow-2xl backdrop-blur-xl">
            <a href="#agenda" className="rounded-full bg-white px-6 py-3 text-sm font-black uppercase tracking-[0.18em] text-navy transition hover:bg-cyan-50">
              Start proposal showcase
            </a>
            <a href="/" className="rounded-full border border-white/40 px-6 py-3 text-sm font-black uppercase tracking-[0.18em] text-white transition hover:bg-white/15">
              Open live demo
            </a>
          </div>
        </div>
      </section>

      <section id="agenda" className="min-h-screen bg-white px-5 py-16 lg:px-10">
        <div className="mx-auto max-w-[1620px]">
          <div className="mb-10 grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.28em] text-lagoon">Proposal agenda</p>
              <h1 className="mt-4 text-5xl font-black tracking-tight text-navy md:text-7xl">Three tasks. One project story.</h1>
            </div>
            <p className="text-xl font-semibold leading-9 text-slate-600">
              I will use this section as my presentation flow. It begins with the weak first prototype, shows how feedback changed the product, proves the market need, and finishes with the technical architecture behind the current app.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {agendaItems.map((item) => (
              <article key={item.id} className="group flex min-h-[33rem] flex-col justify-between rounded-[2rem] border border-blue-100 bg-gradient-to-br from-white via-slate-50 to-blue-50 p-8 shadow-soft transition hover:-translate-y-1 hover:bg-white hover:shadow-2xl">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-navy px-4 py-2 text-sm font-black text-white">{item.short}</span>
                    <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-black text-lagoon ring-1 ring-blue-100">{item.points}</span>
                  </div>
                  <h2 className="mt-6 text-4xl font-black tracking-tight text-navy md:text-5xl">{item.title}</h2>
                  <RubricTextBox text={item.text} />
                  {item.bullets.length > 0 && (
                    <div className="mt-5 grid gap-3">
                      {item.bullets.map((bullet) => (
                        <div key={bullet} className="flex gap-4 rounded-2xl bg-white p-5 text-xl font-black leading-8 text-slate-800 ring-1 ring-blue-100 shadow-sm">
                          <CivicIcon name="decision" className="mt-1 h-6 w-6 shrink-0 text-lagoon" />
                          <span>{bullet}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <a href={`#${item.id}`} className="mt-7 inline-flex items-center justify-center rounded-full bg-navy px-6 py-3 text-sm font-black uppercase tracking-[0.16em] text-white transition group-hover:bg-lagoon">
                  Present {item.short}
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <SlideShell id="task1" eyebrow="Task 1 - Integration of Feedback" title="From brittle image processing to an officer-ready traffic intelligence system">
        <PrototypeSlider />

        <div className="mt-8 rounded-[2.5rem] bg-navy p-8 text-white shadow-soft">
          <p className="text-sm font-black uppercase tracking-[0.28em] text-cyan-200">Why feedback mattered</p>
          <h3 className="mt-4 text-4xl font-black leading-tight">The first version could process pixels. The current version helps officers understand what is happening.</h3>
          <p className="mt-5 text-2xl font-semibold leading-10 text-blue-50">
            This is the core improvement story. I moved from a narrow licence-plate and colour-detection prototype to a traffic-intelligence workflow that detects crowded road scenes, checks relationships between road users, and sends important incidents to officer review.
          </p>
        </div>

        <div className="mt-10 space-y-8">
          {feedbackMap.map((row) => (
            <article key={row.group} className="overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white shadow-soft">
              <div className="border-b border-slate-200 bg-slate-50 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-black uppercase tracking-[0.22em] text-lagoon">Peer feedback evidence</p>
                    <h3 className="mt-2 text-4xl font-black text-navy">{row.group}</h3>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-4 py-2 text-base font-black text-emerald-700 ring-1 ring-emerald-200">Implemented</span>
                </div>
              </div>
              <div className="bg-white p-3 md:p-5">
                <img src={row.image} alt={`${row.group} feedback screenshot`} className="w-full rounded-[1.5rem] border border-slate-200 bg-white shadow-sm" />
              </div>
              <div className="border-t border-slate-200 bg-white px-6 pt-6">
                <p className="text-base font-black uppercase tracking-[0.24em] text-lagoon">Our solution for this feedback</p>
                <h4 className="mt-3 text-4xl font-black leading-tight text-navy">Clear mapping: critique → current improvement → app proof</h4>
              </div>
              <div className="grid gap-5 p-6 xl:grid-cols-3">
                <div className="rounded-2xl bg-red-50 p-6 ring-1 ring-red-100">
                  <p className="text-base font-black uppercase tracking-[0.18em] text-red-700">Critique</p>
                  <p className="mt-4 text-2xl font-bold leading-10 text-slate-800">{row.critique}</p>
                </div>
                <div className="rounded-2xl bg-blue-50 p-6 ring-1 ring-blue-100">
                  <p className="text-base font-black uppercase tracking-[0.18em] text-lagoon">Current improvement</p>
                  <p className="mt-4 text-2xl font-bold leading-10 text-slate-800">{row.upgrade}</p>
                </div>
                <div className="rounded-2xl bg-emerald-50 p-6 ring-1 ring-emerald-100">
                  <p className="text-base font-black uppercase tracking-[0.18em] text-emerald-700">Current app proof</p>
                  <p className="mt-4 text-2xl font-bold leading-10 text-slate-800">{row.proof}</p>
                </div>
              </div>
              <div className="border-t border-slate-200 bg-gradient-to-br from-slate-50 to-blue-50 p-6">
                <div className="rounded-[2rem] border border-blue-100 bg-white p-6 shadow-sm">
                  <p className="text-base font-black uppercase tracking-[0.22em] text-lagoon">Benefits</p>
                  <div className="mt-5 grid gap-4">
                    {row.solutionBullets.map((bullet) => (
                      <div key={bullet} className="flex gap-4 rounded-[1.5rem] bg-slate-50 p-5 text-2xl font-bold leading-10 text-navy ring-1 ring-blue-100">
                        <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xl font-black text-emerald-700 ring-1 ring-emerald-200">✓</span>
                        <span>{bullet}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12">
          <ImageDeckSlider
            label="Further Advancements Beyond Peer Feedback"
            title="Extra upgrades shown as a full-size presentation slide"
            description="This improvement section now appears as a full-size slider slide so it matches the presentation flow used in Tasks 1 to 3."
            slides={[{ src: "/proposal/task1-further-improvement.png", label: "Further Advancements Beyond Peer Feedback" }]}
          />
        </div>

        <div className="mt-10 flex justify-end">
          <a href="#task2" className="rounded-full bg-lagoon px-8 py-4 text-base font-black uppercase tracking-[0.16em] text-white shadow-soft transition hover:bg-teal-800">
            Transition to Task 2: prove the market need
          </a>
        </div>
      </SlideShell>

      <SlideShell id="task2" eyebrow="Task 2 - Verification of Need and Market Validation" title="A real traffic and tourism problem with a public-sector buyer" dark>
        <ImageDeckSlider
          dark
          slides={task2Slides}
        />

        <div className="mt-10 flex justify-end">
          <a href="#task3" className="rounded-full bg-white px-8 py-4 text-base font-black uppercase tracking-[0.16em] text-navy shadow-soft transition hover:bg-cyan-50">
            Transition to Task 3: explain the technical system
          </a>
        </div>
      </SlideShell>

      <SlideShell id="task3" eyebrow="Task 3 - Technical Implementation: AGI Systems" title="The AGI system is a tiered traffic reasoning architecture">
        <ImageDeckSlider
          slides={task3Slides}
        />

        <div className="mt-8 rounded-[2rem] border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-cyan-50 p-7 shadow-soft">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.22em] text-emerald-700">Deployment update</p>
              <h3 className="mt-3 text-3xl font-black text-navy md:text-4xl">This website is now deployed on Vercel.</h3>
              <p className="mt-4 max-w-5xl text-xl font-semibold leading-9 text-slate-700">
                The live Next.js website is publicly deployed through Vercel so the dashboard, proposal showcase, and project demo can be accessed online with HTTPS. This helps show that the current system is not only a local prototype, but a working web application that can be shared for review and presentation.
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-white px-5 py-4 text-center shadow-sm">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">Hosting stack</p>
              <p className="mt-2 text-lg font-black text-navy">Next.js + Vercel</p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex justify-end">
          <a href="#closing" className="rounded-full bg-lagoon px-8 py-4 text-base font-black uppercase tracking-[0.16em] text-white shadow-soft transition hover:bg-teal-800">
            Final slide
          </a>
        </div>
      </SlideShell>

      <section id="closing" className="min-h-screen bg-white px-5 py-16 lg:px-10">
        <div className="mx-auto grid min-h-[80vh] max-w-[1620px] gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.28em] text-lagoon">Closing argument</p>
            <h2 className="mt-4 text-6xl font-black tracking-tight text-navy md:text-8xl">From Quy Nhon to a scalable traffic intelligence platform.</h2>
            <p className="mt-7 text-2xl font-semibold leading-10 text-slate-600">
              The project now has a clearer presentation story: I listened to critique, proved the need with market evidence, and turned the first prototype into a more realistic AI traffic-intelligence demo.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a href="/" className="rounded-full bg-navy px-8 py-4 text-base font-black uppercase tracking-[0.16em] text-white shadow-soft transition hover:bg-slate-800">Open live map demo</a>
              <a href="/review" className="rounded-full bg-lagoon px-8 py-4 text-base font-black uppercase tracking-[0.16em] text-white shadow-soft transition hover:bg-teal-800">Show officer review</a>
            </div>
          </div>
          <div className="rounded-[2.5rem] border border-slate-200 bg-slate-50 p-8 shadow-soft">
            <p className="text-sm font-black uppercase tracking-[0.28em] text-lagoon">Source notes for Task 2</p>
            <div className="mt-6 grid gap-4">
              {sourceNotes.map((note) => (
                <div key={note} className="flex gap-4 rounded-2xl bg-white p-5 text-xl font-bold leading-9 text-slate-700 shadow-sm ring-1 ring-slate-200">
                  <CivicIcon name="record" className="mt-1 h-6 w-6 shrink-0 text-lagoon" />
                  <span>{note}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 rounded-2xl bg-orange-50 p-5 text-xl font-bold leading-9 text-orange-800 ring-1 ring-orange-200">
              Presentation reminder: replace stakeholder placeholders with your real interview notes before final submission.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
