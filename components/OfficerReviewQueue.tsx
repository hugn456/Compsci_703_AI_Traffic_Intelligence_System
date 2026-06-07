"use client";

import { useEffect, useMemo, useState } from "react";
import ExplainableRecord from "@/components/ExplainableRecord";
import type { TrafficEvent } from "@/data/mockTrafficEvents";
import { clearOfficerReviewCases, migrateOfficerReviewQueue, readOfficerReviewCases } from "@/lib/trafficReviewQueue";

export default function OfficerReviewQueue() {
  const [liveCases, setLiveCases] = useState<TrafficEvent[]>([]);

  useEffect(() => {
    migrateOfficerReviewQueue();
    const loadCases = () => setLiveCases(readOfficerReviewCases());
    loadCases();
    window.addEventListener("traffic-review-queue-change", loadCases);
    window.addEventListener("storage", loadCases);
    return () => {
      window.removeEventListener("traffic-review-queue-change", loadCases);
      window.removeEventListener("storage", loadCases);
    };
  }, []);

  const cases = useMemo(() => liveCases, [liveCases]);
  const liveNeedsReview = liveCases.filter((event) => event.reviewStatus === "Needs human review").length;

  return (
    <section className="mx-auto max-w-7xl space-y-8 px-5 py-16 lg:px-8">
      <div className="app-card rounded-[2rem] p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.28em] text-coast">Live officer queue</p>
            <h2 className="mt-2 text-3xl font-black text-ink">Captured cases from AI monitoring</h2>
            <p className="mt-3 max-w-3xl text-sm font-medium leading-7 text-slate-600">
              When the live map or uploaded-video monitor detects a review-worthy incident, the app adds the case here with the captured frame, emergency description, and recommended police response.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-center text-xs sm:grid-cols-3">
            <div className="rounded-2xl bg-teal-50 p-4">
              <p className="text-2xl font-black text-coast">{liveCases.length}</p>
              <p className="mt-1 font-black text-slate-600">Captured</p>
            </div>
            <div className="rounded-2xl bg-orange-50 p-4">
              <p className="text-2xl font-black text-orange-700">{liveNeedsReview}</p>
              <p className="mt-1 font-black text-slate-600">Need review</p>
            </div>
            <button
              type="button"
              onClick={clearOfficerReviewCases}
              disabled={liveCases.length === 0}
              className="rounded-2xl bg-ink px-5 py-4 text-xs font-black text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
            >
              Clear captured cases
            </button>
          </div>
        </div>
      </div>

      {liveCases.length === 0 ? (
        <div className="rounded-[2rem] border border-dashed border-teal-200 bg-teal-50/60 p-6 text-sm font-bold leading-7 text-slate-600">
          No active review case has been captured yet. Open a busy or high-risk live camera, or analyse an uploaded traffic video. New review-worthy incidents will appear here automatically.
        </div>
      ) : null}

      {cases.map((event) => <ExplainableRecord key={event.id} event={event} />)}
    </section>
  );
}
