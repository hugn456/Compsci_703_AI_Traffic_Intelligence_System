export type ReviewStatus = "Needs human review" | "Approved" | "Rejected" | "Monitoring only" | "Appeal requested";

export type TrafficEvent = {
  id: string;
  location: string;
  eventType: string;
  confidence: number;
  severity: "Low" | "Medium" | "High";
  aiDecision: string;
  reviewStatus: ReviewStatus;
  weather: string;
  trafficDensity: string;
  detectedObjects: string[];
  evidence: string[];
  explanation: string;
  recommendation: string;
  timestamp?: string;
  cameraId?: string;
  plateNumber?: string;
  ownerName?: string;
  ownerPhone?: string;
  alertMessage?: string;
  evidenceImageUrl?: string;
  sourceType?: "live-camera" | "offline-video" | "simulation";
  sourceId?: string;
  createdAt?: string;
};

export const trafficEvents: TrafficEvent[] = [
  {
    id: "EVR-001",
    location: "Nguyen Tat Thanh Intersection, Quy Nhon",
    eventType: "Possible lane violation",
    confidence: 78,
    severity: "Medium",
    aiDecision: "Send to human review",
    reviewStatus: "Needs human review",
    weather: "Heavy rain",
    trafficDensity: "High tourism traffic",
    detectedObjects: ["car", "motorbike", "pedestrian", "lane boundary", "temporary obstacle"],
    evidence: ["vehicle crossed lane boundary", "obstacle detected ahead", "low visibility", "nearby motorbike braking"],
    explanation:
      "The vehicle crossed the lane boundary, but the scene contains a temporary obstacle and heavy rain. The system does not issue an automatic fine because the movement may be an avoidance manoeuvre.",
    recommendation: "Queue for officer review before any enforcement action.",
  },
  {
    id: "EVR-002",
    location: "Xuan Dieu Coastal Road",
    eventType: "Congestion hotspot prediction",
    confidence: 86,
    severity: "High",
    aiDecision: "Proactive signal adjustment suggested",
    reviewStatus: "Monitoring only",
    weather: "Clear",
    trafficDensity: "Tourist event nearby",
    detectedObjects: ["cars", "tour buses", "pedestrians", "traffic lights"],
    evidence: ["tour buses slowing near beach entrance", "pedestrian crossing demand rising", "historical event pattern matched"],
    explanation:
      "The system predicts congestion within 15 minutes because tourist buses and pedestrian flow are increasing around the coastal entrance. This is treated as prevention rather than enforcement.",
    recommendation: "Extend pedestrian phase and recommend alternate route to buses.",
  },
  {
    id: "EVR-003",
    location: "Tran Hung Dao Roundabout",
    eventType: "Emergency vehicle priority",
    confidence: 92,
    severity: "High",
    aiDecision: "No violation detected",
    reviewStatus: "Approved",
    weather: "Night",
    trafficDensity: "Medium",
    detectedObjects: ["ambulance", "car", "red light", "siren-like light pattern"],
    evidence: ["ambulance present", "neighbouring camera confirms emergency path", "car yielded to create safe corridor"],
    explanation:
      "A car moved beyond the stop line, but multi-camera context shows it was creating space for an ambulance. The system classifies this as a justified manoeuvre, not a violation.",
    recommendation: "Record as emergency assistance. No fine.",
  },
];

export const pilotMetrics = [
  { label: "Average congestion delay", target: "10–15% reduction", detail: "Measured at pilot intersections before and after deployment." },
  { label: "False violation rate", target: "Lower than baseline", detail: "Every uncertain case is sent to human review during the pilot." },
  { label: "Incident detection speed", target: "Faster response", detail: "Time from camera observation to alert generation." },
  { label: "Emergency vehicle movement", target: "Improved priority", detail: "Measure how quickly emergency vehicles move through target intersections." },
];

export const pilotValidationPlan = [
  { metric: "False violation rate", baseline: "manual sample review", target: "reduce false positives by 30%", method: "compare AI flags against officer review" },
  { metric: "Congestion delay", baseline: "15-min average delay", target: "10–15% lower delay", method: "before/after travel-time comparison" },
  { metric: "Emergency response speed", baseline: "current alert dispatch time", target: "faster incident handoff", method: "measure detection-to-notification time" },
  { metric: "Appeal resolution", baseline: "manual dispute workflow", target: "evidence packet ready in seconds", method: "track EVR completeness and review latency" },
];
