export type AdvancementModule = {
  title: string;
  icon: "advanced" | "megaphone" | "simulation" | "weather" | "scale" | "chart";
  status: "Prototype" | "Ready for pilot" | "Future backend";
  problem: string;
  upgrade: string;
  evidence: string[];
  output: string;
};

export const advancementModules: AdvancementModule[] = [
  {
    title: "Causal Consensus Engine",
    icon: "advanced",
    status: "Prototype",
    problem: "A single camera can misread why a vehicle crossed a line or made an unusual movement.",
    upgrade: "Cross-check the selected camera with neighbouring camera context before sending a case to human review.",
    evidence: ["neighbouring camera check", "obstacle context", "emergency corridor clue", "multi-angle evidence package"],
    output: "Consensus: likely avoidance manoeuvre rather than automatic violation",
  },
  {
    title: "Semantic Nudging Layer",
    icon: "megaphone",
    status: "Ready for pilot",
    problem: "A city system should reduce congestion before violations or crashes happen, not only punish after the event.",
    upgrade: "Generate proactive guidance for road signs, mobile alerts, and traffic operators when congestion risk rises.",
    evidence: ["busyness score", "tourism hotspot", "pedestrian flow", "weather and time context"],
    output: "Nudge: extend pedestrian phase and suggest coastal route diversion",
  },
  {
    title: "Digital Twin Simulation Lab",
    icon: "simulation",
    status: "Future backend",
    problem: "High-stakes traffic decisions should not be tested directly on real roads first.",
    upgrade: "Simulate rain, night, event crowds, emergency vehicles, accidents, and signal timing changes before deployment.",
    evidence: ["scenario replay", "false-positive testing", "policy A/B test", "safety regression check"],
    output: "Simulation result: safer to use human review threshold at confidence below 85%",
  },
  {
    title: "Context Fusion Scoring",
    icon: "weather",
    status: "Prototype",
    problem: "The same driving behaviour can be normal or dangerous depending on rain, school zones, events, and road density.",
    upgrade: "Combine camera detections with weather, GPS/event context, road type, traffic density, and historical risk.",
    evidence: ["camera frame", "weather", "event calendar", "traffic density", "history score"],
    output: "Risk score: medium-high because rain + crowded pedestrian crossing increases consequence",
  },
  {
    title: "Trust, Appeal, and Audit Queue",
    icon: "scale",
    status: "Ready for pilot",
    problem: "If the system wrongly flags a driver, public trust can be damaged quickly.",
    upgrade: "Create an appeal-ready evidence packet with frame, timestamp, object boxes, relationship graph, explanation, and reviewer notes.",
    evidence: ["original frame", "AI boxes", "relationship graph", "confidence score", "reviewer decision"],
    output: "Appeal package prepared: officer can approve, reject, or request more evidence",
  },
  {
    title: "Pilot KPI Monitor",
    icon: "chart",
    status: "Ready for pilot",
    problem: "The project needs measurable proof before city-wide expansion.",
    upgrade: "Track pilot metrics such as congestion delay, false violation rate, emergency response speed, and appeal outcomes.",
    evidence: ["baseline vs pilot", "daily dashboard", "false-positive log", "review latency"],
    output: "Pilot readout: focus next expansion on the two intersections with highest delay reduction",
  },
];

export const causalConsensusSteps = [
  { step: "Detect", detail: "The edge detector flags an abnormal movement or crowded scene." },
  { step: "Retrieve", detail: "The system checks neighbouring cameras, previous frames, and contextual metadata." },
  { step: "Compare", detail: "The relationship graph checks whether the behaviour was isolated or caused by another road user." },
  { step: "Explain", detail: "The case becomes an evidence record instead of a black-box violation." },
  { step: "Review", detail: "High-risk or uncertain cases move to an officer queue before final action." },
];

export const nudgingActions: Array<{ label: string; value: string; icon: "roadwork" | "phone" | "trafficLight" | "officer" }> = [
  { label: "Dynamic road sign", value: "Slow down near beach entrance", icon: "roadwork" },
  { label: "Mobile alert", value: "Tour bus route diversion suggested", icon: "phone" },
  { label: "Signal timing", value: "Extend pedestrian phase by 12 seconds", icon: "trafficLight" },
  { label: "Operator task", value: "Review coastal roundabout congestion", icon: "officer" },
];

export const simulationScenarios = [
  { name: "Night rain", risk: "High", result: "Increase human-review threshold" },
  { name: "Emergency vehicle", risk: "High", result: "Suppress automatic violation" },
  { name: "Tourist event crowd", risk: "Medium", result: "Trigger semantic nudging" },
  { name: "Fallen obstacle", risk: "High", result: "Require multi-camera consensus" },
];
