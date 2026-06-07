import CivicIcon from "@/components/CivicIcon";
import type { TrafficEvent } from "@/data/mockTrafficEvents";

type ExplainableRecordProps = { event: TrafficEvent };

function severityClass(severity: TrafficEvent["severity"]) {
  if (severity === "High") return "bg-red-50 text-red-700 ring-red-100";
  if (severity === "Medium") return "bg-orange-50 text-orange-700 ring-orange-100";
  return "bg-blue-50 text-lagoon ring-blue-100";
}

function statusClass(status: TrafficEvent["reviewStatus"]) {
  if (status === "Needs human review") return "bg-orange-50 text-orange-700 ring-orange-100";
  if (status === "Approved") return "bg-emerald-50 text-emerald-700 ring-emerald-100";
  if (status === "Rejected") return "bg-red-50 text-red-700 ring-red-100";
  return "bg-blue-50 text-lagoon ring-blue-100";
}

export default function ExplainableRecord({ event }: ExplainableRecordProps) {
  const isEmergency = event.severity === "High" || event.reviewStatus === "Needs human review";

  return (
    <article className="app-card rounded-[2rem] p-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-base font-extrabold uppercase tracking-[0.22em] text-lagoon">Officer incident report</p>
          <h2 className="mt-2 text-3xl font-black text-ink">{event.id}</h2>
          <p className="mt-2 text-slate-600">{event.location}</p>
          {event.timestamp ? <p className="mt-1 text-base font-semibold text-slate-500">{event.timestamp}</p> : null}
          {event.sourceType ? (
            <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3.5 py-1.5 text-sm font-black text-lagoon ring-1 ring-blue-100">
              <CivicIcon name={event.sourceType === "live-camera" ? "camera" : event.sourceType === "offline-video" ? "video" : "simulation"} className="h-4 w-4" />
              {event.sourceType === "live-camera" ? "Live camera report" : event.sourceType === "offline-video" ? "Uploaded video report" : "Simulation report"}
            </p>
          ) : null}
        </div>
        <div className="grid gap-2 text-right">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-base text-slate-500">Confidence</p>
            <p className="text-4xl font-black text-ink">{event.confidence}%</p>
          </div>
          <span className={`rounded-full px-3.5 py-1.5 text-sm font-black ring-1 ${severityClass(event.severity)}`}>{event.severity} severity</span>
        </div>
      </div>

      {event.evidenceImageUrl ? (
        <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 shadow-soft">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-white">
            <p className="inline-flex items-center gap-2 text-sm font-black"><CivicIcon name="photo" className="h-4 w-4" /> Captured frame at alert time</p>
            <span className="rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-black text-teal-100">Officer review frame</span>
          </div>
          <img src={event.evidenceImageUrl} alt={`Captured frame for ${event.id}`} className="max-h-[440px] w-full object-contain" />
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="soft-panel rounded-2xl p-4">
          <p className="text-base font-bold text-slate-500">Incident Type</p>
          <p className="mt-2 font-black text-ink">{event.eventType}</p>
        </div>
        <div className="soft-panel rounded-2xl p-4">
          <p className="text-base font-bold text-slate-500">Triage Decision</p>
          <p className="mt-2 font-black text-ink">{event.aiDecision}</p>
        </div>
        <div className="soft-panel rounded-2xl p-4">
          <p className="text-base font-bold text-slate-500">Officer Status</p>
          <p className={`mt-2 inline-flex rounded-full px-3.5 py-1.5 text-sm font-black ring-1 ${statusClass(event.reviewStatus)}`}>{event.reviewStatus}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border border-slate-200 bg-white/80 p-5">
          <div className="flex items-center gap-3">
            <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${isEmergency ? "bg-red-50 text-red-700" : "bg-blue-50 text-lagoon"}`}>
              <CivicIcon name={isEmergency ? "problem" : "record"} className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-black text-ink">Emergency Description for Police</h3>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">What the officer should understand first</p>
            </div>
          </div>
          <p className="mt-5 text-base leading-8 text-slate-700">{event.explanation}</p>

          <div className="mt-5 rounded-2xl bg-slate-50 p-4">
            <p className="flex items-center gap-2 text-base font-black text-ink"><CivicIcon name="location" className="h-4 w-4 text-lagoon" /> Operational Context</p>
            <div className="mt-3 grid gap-2 text-sm font-bold text-slate-600 sm:grid-cols-2">
              <p><span className="text-slate-400">Traffic:</span> {event.trafficDensity}</p>
              <p><span className="text-slate-400">Weather:</span> {event.weather}</p>
              {event.cameraId ? <p><span className="text-slate-400">Source ID:</span> {event.cameraId}</p> : null}
              {event.alertMessage ? <p><span className="text-slate-400">Alert:</span> {event.alertMessage}</p> : null}
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-navy via-slate-800 to-lagoon p-5 text-white shadow-soft">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-white">
              <CivicIcon name="officer" className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-black">Action Recommendations</h3>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-100">Report and response guidance</p>
            </div>
          </div>
          <p className="mt-5 text-base leading-8 text-slate-100">{event.recommendation}</p>

          <div className="mt-5 rounded-2xl bg-white/10 p-4">
            <p className="flex items-center gap-2 text-base font-black text-teal-100"><CivicIcon name="object" className="h-4 w-4" /> Detected Context</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {event.detectedObjects.map((item) => (
                <span key={item} className="rounded-full bg-white/10 px-3.5 py-2 text-sm font-bold text-white ring-1 ring-white/10">{item}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
