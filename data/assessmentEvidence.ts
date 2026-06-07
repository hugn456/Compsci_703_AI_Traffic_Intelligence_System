import type { CivicIconName } from "@/components/CivicIcon";

export type RubricArea = {
  label: string;
  points: string;
  focus: string;
  appEvidence: string[];
  icon: CivicIconName;
};

export const rubricAreas: RubricArea[] = [
  {
    label: "Integration of feedback",
    points: "4 pts",
    focus: "Show exactly how Round 1 critique changed the project.",
    icon: "review",
    appEvidence: [
      "Feedback-to-feature matrix links each critique to an implemented dashboard module.",
      "Officer Review now captures incidents from live camera and uploaded-video monitoring.",
      "Hybrid detection, relationship graph, review gate, and emergency report are visible in the prototype.",
    ],
  },
  {
    label: "Need and market validation",
    points: "8 pts",
    focus: "Prove the problem is real, quantified, and connected to a payer.",
    icon: "chart",
    appEvidence: [
      "Market sizing model separates TAM, SAM, and realistic first-city beachhead.",
      "Problem evidence uses Quy Nhon tourism, road-safety, violation, and revenue-leak data.",
      "Stakeholder validation log records interview notes and willingness-to-pay signals.",
    ],
  },
  {
    label: "Technical implementation: AGI systems",
    points: "8 pts",
    focus: "Explain the technical how, deployment path, and why the AI approach fits the pain point.",
    icon: "ai",
    appEvidence: [
      "Agentic traffic loop: sense, graph, reason, escalate, notify, and review.",
      "Prototype vs production architecture clarifies what is running now and what would move to edge/cloud deployment.",
      "Context-fusion scoring shows how weather, location, density, and historical risk affect decisions.",
    ],
  },
];

export const feedbackIntegration = [
  {
    source: "Group 26",
    critique: "City-scale video cannot send every frame to a heavy model. The project needed a realistic edge/cloud pipeline.",
    implemented: "The app uses lightweight browser detection first, only creates review cases for strong triggers, and keeps the heavy reasoning layer as an escalation stage.",
    visibleIn: "Live Map → Hybrid status, Offline Video analysis, Officer Review trigger",
    status: "Implemented in prototype",
  },
  {
    source: "Group 3",
    critique: "Vehicles should not be analysed alone. The system needs graph-style spatial and temporal relationships.",
    implemented: "Detected road users are connected with GNN-style relationship edges, high-risk relationships, and multi-object context before officer escalation.",
    visibleIn: "AI overlay boxes + relationship lines + graph edge count",
    status: "Implemented in prototype",
  },
  {
    source: "Group 24",
    critique: "The system should be tested safely and should not automatically punish people when the AI may be wrong.",
    implemented: "The app creates an officer incident report rather than an automatic fine, with emergency description, context, and action recommendations.",
    visibleIn: "Officer Review page",
    status: "Implemented in prototype",
  },
  {
    source: "Group 14",
    critique: "Use a tiered architecture: YOLO-style detection first, VLM-style reasoning only when the scene is complex, and explain the final judgement.",
    implemented: "The app separates object detection, relationship graph, complex reasoning trigger, and officer review. The review case is written as a police-ready incident report.",
    visibleIn: "Hybrid AI status + Officer Incident Report",
    status: "Implemented in prototype",
  },
  {
    source: "Group 20 / Group 2",
    critique: "The project needs clearer validation metrics and a realistic staged rollout.",
    implemented: "The new assessment dashboard adds pilot KPIs for false review rate, congestion delay, emergency response time, and review turnaround.",
    visibleIn: "Assessment → Pilot success metrics",
    status: "Added for assessment",
  },
];

export const marketSizing = [
  {
    label: "TAM",
    title: "Regional smart-city traffic software",
    value: "US$144M / year",
    formula: "800 suitable cities × US$180k annual platform contract",
    note: "Assumption-based market model for mid-size tourism or congestion-sensitive cities that could buy AI traffic intelligence.",
  },
  {
    label: "SAM",
    title: "Vietnam government traffic deployments",
    value: "US$7.6M / year",
    formula: "63 provinces/cities × US$120k yearly deployment budget",
    note: "Narrower reachable market for Vietnamese public-sector traffic monitoring and smart-city pilots.",
  },
  {
    label: "SOM",
    title: "First 3-year beachhead",
    value: "US$400k / year",
    formula: "5 pilot cities/districts × US$80k annual contract",
    note: "A realistic early target after one Quy Nhon pilot proves lower congestion, faster response, and lower false violation review.",
  },
];

export const needEvidence = [
  { metric: "Tourism pressure", value: "9.2M visitors in 2024", detail: "Large visitor growth increases congestion and makes transport reliability part of the tourism experience." },
  { metric: "Early 2025 demand", value: "4.2M visitors in 4 months", detail: "The city needs scalable monitoring during peak tourist periods, holidays, and events." },
  { metric: "Local safety issue", value: "100–150 annual fatalities", detail: "The need is not only economic; it is also public safety and emergency response." },
  { metric: "Violation workload", value: "~15,100 cases/year", detail: "Manual or rule-only review can become expensive and vulnerable to false positives." },
  { metric: "Revenue leak estimate", value: "~US$46M lost time/year", detail: "Delays affect tourists, logistics, local businesses, and city image." },
];

export const payerEvidence = [
  {
    payer: "City transport department",
    budgetLogic: "Pays for congestion reduction, signal optimisation, emergency response, and safer intersections.",
    proofNeeded: "Letter of support, pilot budget range, or meeting notes from transport officials.",
  },
  {
    payer: "Traffic police / enforcement authority",
    budgetLogic: "Pays for review queues, incident prioritisation, transparent evidence, and lower false-violation disputes.",
    proofNeeded: "Interview showing need for explainability, escalation thresholds, and evidence packets.",
  },
  {
    payer: "Tourism or city economic office",
    budgetLogic: "Pays when congestion affects visitor satisfaction, event management, and destination image.",
    proofNeeded: "Tourism stakeholder quote connecting traffic delay with visitor experience or repeat visits.",
  },
];

export const competitorMatrix = [
  {
    competitor: "Traditional CCTV and red-light cameras",
    strength: "Already installed and familiar to cities.",
    weakness: "Mostly rule-based and weak at explaining context or emergency exceptions.",
    differentiation: "This system adds context reasoning, review thresholds, and police-ready incident descriptions.",
  },
  {
    competitor: "Generic smart-city dashboards",
    strength: "Good at centralised monitoring and reporting.",
    weakness: "Often show data but do not produce case-level reasoning or explain ambiguous incidents.",
    differentiation: "This prototype links detection, graph relationships, notification triggers, and officer action recommendations.",
  },
  {
    competitor: "Cloud video analytics vendors",
    strength: "Can provide strong object detection and scalable infrastructure.",
    weakness: "May be costly if every frame is sent to the cloud and may not fit local Quy Nhon workflows.",
    differentiation: "Hybrid edge-first design reduces heavy-model calls and uses local traffic/tourism context.",
  },
  {
    competitor: "Manual traffic police monitoring",
    strength: "Human judgement is trusted for complex cases.",
    weakness: "Slow during many cameras, busy periods, and repeated congestion events.",
    differentiation: "The app prioritises cases and gives officers a concise emergency report instead of replacing human authority.",
  },
];

export const technicalStack = [
  {
    stage: "1. Sense",
    current: "Browser-based COCO-SSD detector with multi-scale crops and rider filtering.",
    production: "Edge YOLO model trained on Vietnam traffic footage and deployed near cameras.",
    why: "Filters normal scenes quickly and avoids sending every frame to the cloud.",
    icon: "camera" as CivicIconName,
  },
  {
    stage: "2. Structure",
    current: "GNN-style relationship edges between vehicles, pedestrians, bikes, animals, and hazards.",
    production: "Spatiotemporal graph across camera topology and vehicle trajectories.",
    why: "Makes the system reason about interactions rather than isolated objects.",
    icon: "graph" as CivicIconName,
  },
  {
    stage: "3. Context fusion",
    current: "Risk scoring from object count, vulnerable road users, camera priority, and relationship risk.",
    production: "Fuse weather, GPS, events, school zones, historical crashes, and emergency signals.",
    why: "Different contexts require different thresholds and different officer actions.",
    icon: "weather" as CivicIconName,
  },
  {
    stage: "4. Reason",
    current: "Rule-based complex-scene trigger that simulates when a VLM/agent should be called.",
    production: "Vision-language agent summarises the frame, asks traffic tools for context, and writes an incident report.",
    why: "Uses heavy reasoning only for ambiguous, high-risk, or review-worthy scenes.",
    icon: "reasoning" as CivicIconName,
  },
  {
    stage: "5. Act with human review",
    current: "Officer Review queue with captured screenshot, emergency description, and recommended actions.",
    production: "Police dispatch workflow, audit trail, appeal process, and digital twin validation before deployment.",
    why: "Improves trust by keeping final action with trained officers for high-stakes cases.",
    icon: "officer" as CivicIconName,
  },
];

export const pilotKpis = [
  { label: "False alert rate", target: "↓ 30%", detail: "Compare AI-prioritised cases with officer final judgement." },
  { label: "Review turnaround", target: "< 2 min", detail: "Time from incident capture to officer triage." },
  { label: "Congestion delay", target: "↓ 10–15%", detail: "Measure delay at selected intersections before and after pilot." },
  { label: "Emergency response support", target: "Faster routing", detail: "Track whether incident detection helps officers reach blocked intersections sooner." },
];
