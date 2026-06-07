"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CivicIcon from "@/components/CivicIcon";
import { getTrafficObjectDetector } from "@/lib/trafficModel";
import { saveOfficerReviewCase } from "@/lib/trafficReviewQueue";
import { quyNhonCameras, type QuyNhonCamera } from "@/data/quyNhonCameras";

type ModelPrediction = { bbox: [number, number, number, number]; class: string; score: number };
type DetectableSource = HTMLVideoElement | HTMLImageElement | HTMLCanvasElement;
type ModelLike = { detect: (source: DetectableSource, maxNumBoxes?: number, minScore?: number) => Promise<ModelPrediction[]> };
type TrafficClass = "car" | "motorbike" | "bike" | "pedestrian" | "animal" | "roadObject" | "bus" | "truck";
type Detection = { id: string; className: TrafficClass; modelClass: string; score: number; bbox: [number, number, number, number] };
type RelationshipEdge = { from: string; to: string; distance: number; risk: "low" | "medium" | "high" };
type ModelStatus = "loading" | "ready" | "error";

const CLASS_MAP: Record<string, TrafficClass | undefined> = {
  car: "car",
  motorcycle: "motorbike",
  bicycle: "bike",
  person: "pedestrian",
  bus: "bus",
  truck: "truck",
  dog: "animal",
  cat: "animal",
  bird: "animal",
  horse: "animal",
  sheep: "animal",
  cow: "animal",
  "traffic light": "roadObject",
  "stop sign": "roadObject",
};

const CLASS_STYLE: Record<TrafficClass, { stroke: string; fill: string; label: string }> = {
  car: { stroke: "#22c55e", fill: "rgba(34, 197, 94, 0.16)", label: "Car" },
  motorbike: { stroke: "#f97316", fill: "rgba(249, 115, 22, 0.17)", label: "Motorbike" },
  bike: { stroke: "#3b82f6", fill: "rgba(59, 130, 246, 0.17)", label: "Bike" },
  pedestrian: { stroke: "#ec4899", fill: "rgba(236, 72, 153, 0.18)", label: "Pedestrian" },
  animal: { stroke: "#a855f7", fill: "rgba(168, 85, 247, 0.18)", label: "Animal" },
  roadObject: { stroke: "#eab308", fill: "rgba(234, 179, 8, 0.18)", label: "Road object" },
  bus: { stroke: "#06b6d4", fill: "rgba(6, 182, 212, 0.17)", label: "Bus" },
  truck: { stroke: "#64748b", fill: "rgba(100, 116, 139, 0.19)", label: "Truck" },
};

function getCounts(detections: Detection[]) {
  return detections.reduce<Record<TrafficClass, number>>(
    (counts, detection) => {
      counts[detection.className] += 1;
      return counts;
    },
    { car: 0, motorbike: 0, bike: 0, pedestrian: 0, animal: 0, roadObject: 0, bus: 0, truck: 0 },
  );
}

function getCentre(detection: Detection) {
  const [x, y, width, height] = detection.bbox;
  return { x: x + width / 2, y: y + height / 2 };
}

function getBoxArea(box: [number, number, number, number]) {
  return Math.max(0, box[2]) * Math.max(0, box[3]);
}

function getIntersectionArea(a: [number, number, number, number], b: [number, number, number, number]) {
  const left = Math.max(a[0], b[0]);
  const top = Math.max(a[1], b[1]);
  const right = Math.min(a[0] + a[2], b[0] + b[2]);
  const bottom = Math.min(a[1] + a[3], b[1] + b[3]);
  return Math.max(0, right - left) * Math.max(0, bottom - top);
}

function getIoU(a: [number, number, number, number], b: [number, number, number, number]) {
  const intersection = getIntersectionArea(a, b);
  const union = getBoxArea(a) + getBoxArea(b) - intersection;
  return union <= 0 ? 0 : intersection / union;
}

function getOverlapRatio(a: [number, number, number, number], b: [number, number, number, number]) {
  const intersection = getIntersectionArea(a, b);
  const smallerArea = Math.min(getBoxArea(a), getBoxArea(b));
  return smallerArea <= 0 ? 0 : intersection / smallerArea;
}

function detectionPriority(detection: Detection) {
  const priority: Record<TrafficClass, number> = { bus: 8, truck: 7, car: 6, motorbike: 5, bike: 4, pedestrian: 3, animal: 2, roadObject: 1 };
  return priority[detection.className] + detection.score;
}

function getClassThreshold(className: TrafficClass, minScore: number) {
  const base = Math.max(0.18, minScore);
  if (className === "motorbike" || className === "bike") return Math.max(0.12, base - 0.08);
  if (className === "car") return Math.max(0.15, base - 0.04);
  if (className === "bus" || className === "truck") return Math.max(0.16, base - 0.05);
  if (className === "roadObject") return Math.min(0.92, base + 0.08);
  return base;
}

function getBoxCentreDistance(a: Detection, b: Detection) {
  const centreA = getCentre(a);
  const centreB = getCentre(b);
  return Math.hypot(centreA.x - centreB.x, centreA.y - centreB.y);
}

function blendBoxes(a: [number, number, number, number], b: [number, number, number, number], newWeight = 0.7) {
  const oldWeight = 1 - newWeight;
  return [
    a[0] * oldWeight + b[0] * newWeight,
    a[1] * oldWeight + b[1] * newWeight,
    a[2] * oldWeight + b[2] * newWeight,
    a[3] * oldWeight + b[3] * newWeight,
  ] as [number, number, number, number];
}

function stabiliseDetections(current: Detection[], previous: Detection[]) {
  return current.map((detection) => {
    const match = previous
      .filter((candidate) => candidate.className === detection.className)
      .map((candidate) => ({ candidate, score: getIoU(candidate.bbox, detection.bbox) }))
      .sort((a, b) => b.score - a.score)[0];

    if (!match || match.score < 0.2) return detection;

    return {
      ...detection,
      bbox: blendBoxes(match.candidate.bbox, detection.bbox),
      score: Math.min(0.99, detection.score * 0.85 + match.candidate.score * 0.15 + 0.025),
    };
  });
}

function looksLikeRider(person: Detection, vehicle: Detection) {
  if (person.className !== "pedestrian") return false;
  if (vehicle.className !== "motorbike" && vehicle.className !== "bike") return false;

  const [px, py, pw, ph] = person.bbox;
  const [vx, vy, vw, vh] = vehicle.bbox;
  const personBottom = py + ph;
  const personCenterX = px + pw / 2;
  const vehicleLeft = vx;
  const vehicleRight = vx + vw;
  const vehicleTop = vy;
  const vehicleBottom = vy + vh;
  const overlap = getOverlapRatio(person.bbox, vehicle.bbox);
  const horizontallyInsideVehicle = personCenterX >= vehicleLeft - vw * 0.25 && personCenterX <= vehicleRight + vw * 0.25;
  const seatedOnVehicle = personBottom >= vehicleTop + vh * 0.15 && personBottom <= vehicleBottom + vh * 0.9;
  const similarScale = ph <= vh * 3.8 && pw <= vw * 1.8;

  return (overlap >= 0.08 || (horizontallyInsideVehicle && seatedOnVehicle)) && similarScale;
}

function refineTrafficDetections(detections: Detection[], minScore: number, sourceWidth: number, sourceHeight: number) {
  const minObjectArea = Math.max(36, sourceWidth * sourceHeight * 0.00003);
  const sorted = detections
    .filter((detection) => {
      const [x, y, width, height] = detection.bbox;
      const insideFrame = x + width > 0 && y + height > 0 && x < sourceWidth && y < sourceHeight;
      const largeEnough = width >= 5 && height >= 5 && width * height >= minObjectArea;
      return insideFrame && largeEnough && detection.score >= getClassThreshold(detection.className, minScore);
    })
    .sort((a, b) => detectionPriority(b) - detectionPriority(a));

  const deduped: Detection[] = [];
  sorted.forEach((candidate) => {
    const duplicateIndex = deduped.findIndex((kept) => {
      const sameClass = candidate.className === kept.className;
      const sameRegion = getIoU(candidate.bbox, kept.bbox) > 0.38 || getOverlapRatio(candidate.bbox, kept.bbox) > 0.76;
      const closeCentres = getBoxCentreDistance(candidate, kept) < Math.min(candidate.bbox[2] + kept.bbox[2], candidate.bbox[3] + kept.bbox[3]) * 0.42;
      return sameClass && (sameRegion || closeCentres);
    });

    if (duplicateIndex === -1) {
      deduped.push(candidate);
    } else if (candidate.score > deduped[duplicateIndex].score) {
      deduped[duplicateIndex] = candidate;
    }
  });

  const twoWheelers = deduped.filter((detection) => detection.className === "motorbike" || detection.className === "bike");
  const withoutRidersAsPedestrians = deduped
    .filter((detection) => {
      if (detection.className !== "pedestrian") return true;
      return !twoWheelers.some((vehicle) => looksLikeRider(detection, vehicle));
    })
    .map((detection) => {
      if (detection.className !== "motorbike" && detection.className !== "bike") return detection;
      const hasRider = deduped.some((candidate) => candidate.className === "pedestrian" && looksLikeRider(candidate, detection));
      return hasRider ? { ...detection, score: Math.min(0.99, detection.score + 0.06), modelClass: `${detection.modelClass} + rider` } : detection;
    });

  return withoutRidersAsPedestrians.sort((a, b) => a.bbox[1] - b.bbox[1]);
}

async function runVideoFrameDetection(model: ModelLike, video: HTMLVideoElement, minScore: number, useDetailPass: boolean) {
  const naturalWidth = video.videoWidth || 1280;
  const naturalHeight = video.videoHeight || 720;
  const candidateThreshold = Math.max(0.12, Math.min(0.2, minScore - 0.06));
  const mapped: Array<{ prediction: ModelPrediction; offsetX: number; offsetY: number; scaleX: number; scaleY: number }> = [];

  async function detectCanvasFromFrame(
    sourceX: number,
    sourceY: number,
    sourceWidth: number,
    sourceHeight: number,
    canvasWidth: number,
    threshold: number,
    filter = "contrast(1.08) saturate(1.08) brightness(1.02)",
  ) {
    const safeWidth = Math.max(1, Math.min(sourceWidth, naturalWidth - sourceX));
    const safeHeight = Math.max(1, Math.min(sourceHeight, naturalHeight - sourceY));
    const canvas = document.createElement("canvas");
    canvas.width = canvasWidth;
    canvas.height = Math.max(1, Math.round((canvasWidth / safeWidth) * safeHeight));
    const context = canvas.getContext("2d");
    if (!context) return;
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "medium";
    context.filter = filter;
    context.drawImage(video, sourceX, sourceY, safeWidth, safeHeight, 0, 0, canvas.width, canvas.height);
    const predictions = await model.detect(canvas, 70, threshold);
    predictions.forEach((prediction) => {
      mapped.push({ prediction, offsetX: sourceX, offsetY: sourceY, scaleX: safeWidth / canvas.width, scaleY: safeHeight / canvas.height });
    });
  }

  // Video frames arrive continuously, so use smaller inference canvases than still images.
  // A lower-road detail pass runs only occasionally to avoid browser lag.
  const inferenceWidth = Math.min(1120, Math.max(800, Math.round(naturalWidth * 0.72)));
  await detectCanvasFromFrame(0, 0, naturalWidth, naturalHeight, inferenceWidth, candidateThreshold);

  if (useDetailPass && naturalWidth >= 850 && naturalHeight >= 480) {
    const lowerHalfY = naturalHeight * 0.38;
    await detectCanvasFromFrame(0, lowerHalfY, naturalWidth, naturalHeight - lowerHalfY, Math.min(960, Math.max(720, Math.round(naturalWidth * 0.58))), Math.max(0.1, candidateThreshold - 0.03), "contrast(1.14) saturate(1.12) brightness(1.03)");
  }

  const detections = mapped
    .map(({ prediction, offsetX, offsetY, scaleX, scaleY }, index) => {
      const className = CLASS_MAP[prediction.class];
      if (!className) return null;
      const [x, y, width, height] = prediction.bbox;
      return {
        id: `${prediction.class}-${index}`,
        className,
        modelClass: prediction.class,
        score: prediction.score,
        bbox: [offsetX + x * scaleX, offsetY + y * scaleY, width * scaleX, height * scaleY] as [number, number, number, number],
      } satisfies Detection;
    })
    .filter((item): item is Detection => Boolean(item));

  return refineTrafficDetections(detections, minScore, naturalWidth, naturalHeight).slice(0, 55);
}

function buildRelationshipEdges(detections: Detection[], sourceWidth: number, sourceHeight: number) {
  const edges: RelationshipEdge[] = [];
  const threshold = Math.max(100, Math.min(sourceWidth, sourceHeight) * 0.28);

  for (let i = 0; i < detections.length; i += 1) {
    for (let j = i + 1; j < detections.length; j += 1) {
      const a = getCentre(detections[i]);
      const b = getCentre(detections[j]);
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (distance <= threshold) {
        const vulnerable = [detections[i].className, detections[j].className].some((name) => ["pedestrian", "bike", "animal"].includes(name));
        const risk = distance < threshold * 0.45 && vulnerable ? "high" : distance < threshold * 0.65 ? "medium" : "low";
        edges.push({ from: detections[i].id, to: detections[j].id, distance: Math.round(distance), risk });
      }
    }
  }

  return edges.sort((a, b) => a.distance - b.distance).slice(0, 12);
}

function drawOverlay(canvas: HTMLCanvasElement, video: HTMLVideoElement, detections: Detection[], edges: RelationshipEdge[], showOverlay: boolean) {
  const displayWidth = video.clientWidth || video.videoWidth || 1280;
  const displayHeight = video.clientHeight || video.videoHeight || 720;
  const naturalWidth = video.videoWidth || displayWidth;
  const naturalHeight = video.videoHeight || displayHeight;

  canvas.width = displayWidth;
  canvas.height = displayHeight;

  const context = canvas.getContext("2d");
  if (!context) return;
  context.clearRect(0, 0, canvas.width, canvas.height);
  if (!showOverlay) return;

  const scaleX = displayWidth / naturalWidth;
  const scaleY = displayHeight / naturalHeight;

  edges.forEach((edge) => {
    const source = detections.find((detection) => detection.id === edge.from);
    const target = detections.find((detection) => detection.id === edge.to);
    if (!source || !target) return;
    const a = getCentre(source);
    const b = getCentre(target);
    context.beginPath();
    context.moveTo(a.x * scaleX, a.y * scaleY);
    context.lineTo(b.x * scaleX, b.y * scaleY);
    context.lineWidth = edge.risk === "high" ? 4 : edge.risk === "medium" ? 3 : 2;
    context.strokeStyle = edge.risk === "high" ? "rgba(239, 68, 68, 0.9)" : edge.risk === "medium" ? "rgba(249, 115, 22, 0.75)" : "rgba(14, 165, 233, 0.55)";
    context.stroke();
  });

  detections.forEach((detection) => {
    const [x, y, width, height] = detection.bbox;
    const style = CLASS_STYLE[detection.className];
    const left = x * scaleX;
    const top = y * scaleY;
    const boxWidth = width * scaleX;
    const boxHeight = height * scaleY;
    const label = `${style.label} ${(detection.score * 100).toFixed(0)}%`;

    context.lineWidth = 3;
    context.strokeStyle = style.stroke;
    context.fillStyle = style.fill;
    context.fillRect(left, top, boxWidth, boxHeight);
    context.strokeRect(left, top, boxWidth, boxHeight);

    context.font = "800 16px Arial";
    const labelWidth = Math.max(116, context.measureText(label).width + 20);
    const labelHeight = 30;
    const labelY = Math.max(0, top - labelHeight - 3);
    context.fillStyle = style.stroke;
    context.fillRect(left, labelY, labelWidth, labelHeight);
    context.fillStyle = "#ffffff";
    context.fillText(label, left + 10, labelY + 21);
  });
}

function speakAlert(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const speech = new SpeechSynthesisUtterance(text);
  speech.rate = 0.95;
  window.speechSynthesis.speak(speech);
}

function requestBrowserNotification(title: string, body: string) {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;
  new Notification(title, { body });
}

function captureVideoEvidenceFrame(video: HTMLVideoElement | null, overlay: HTMLCanvasElement | null) {
  if (!video || !video.videoWidth || !video.videoHeight) return undefined;

  try {
    const maxEvidenceWidth = 960;
    const scale = Math.min(1, maxEvidenceWidth / video.videoWidth);
    const evidenceCanvas = document.createElement("canvas");
    evidenceCanvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    evidenceCanvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const context = evidenceCanvas.getContext("2d");
    if (!context) return undefined;

    context.drawImage(video, 0, 0, evidenceCanvas.width, evidenceCanvas.height);
    if (overlay && overlay.width > 0 && overlay.height > 0) {
      context.drawImage(overlay, 0, 0, overlay.width, overlay.height, 0, 0, evidenceCanvas.width, evidenceCanvas.height);
    }

    return evidenceCanvas.toDataURL("image/jpeg", 0.68);
  } catch {
    return undefined;
  }
}

function buildDetectedObjectLabels(counts: Record<TrafficClass, number>) {
  const labels = Object.entries(counts)
    .filter(([, count]) => count > 0)
    .map(([name, count]) => `${count} ${CLASS_STYLE[name as TrafficClass].label}${count > 1 ? "s" : ""}`);
  return labels.length > 0 ? labels : ["No confident object detected yet"];
}

function readWarningAlertsEnabled() {
  if (typeof window === "undefined") return true;
  const stored = window.localStorage.getItem("traffic-notifications-enabled");
  return stored === null ? true : stored === "true";
}

function getOfflineWarningMessage(detections: Detection[], edges: RelationshipEdge[], videoName: string) {
  const counts = getCounts(detections);
  const vehicleCount = counts.car + counts.motorbike + counts.bike + counts.bus + counts.truck;
  const vulnerableCount = counts.pedestrian + counts.bike + counts.animal;
  const hasHighRiskInteraction = edges.some((edge) => edge.risk === "high");
  const hasAnimal = detections.some((detection) => detection.className === "animal");
  const severeCongestion = vehicleCount >= 9 || edges.length >= 8;

  if (hasHighRiskInteraction) return `Emergency risk detected in ${videoName}. Close interactions between road users require officer review.`;
  if (hasAnimal) return `Road hazard detected in ${videoName}. An animal or unusual road user may obstruct traffic.`;
  if (severeCongestion) return `Severe traffic build-up detected in ${videoName}. Many vehicles are present and traffic police may need to manage flow.`;
  if (vehicleCount >= 6 && vulnerableCount > 0) return `Crowded traffic with vulnerable road users detected in ${videoName}. Officer review is recommended.`;
  return null;
}

function buildOfflineOfficerEmergencyBrief(sourceLabel: string, message: string, vehicleCount: number, relationshipCount: number, vulnerableCount: number) {
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes("severe traffic") || lowerMessage.includes("build-up") || lowerMessage.includes("many vehicles")) {
    return {
      eventType: "Severe traffic build-up",
      severity: "High" as const,
      explanation: `${sourceLabel} shows a heavy traffic build-up in the uploaded footage. The AI counted ${vehicleCount} vehicle-class object(s) and ${relationshipCount} close relationship edge(s), which may indicate congestion, blockage, stalled vehicles, or a developing incident.`,
      recommendation: "Report the clip to the traffic control officer, inspect several seconds before and after the captured frame, and consider dispatching police or adjusting traffic flow if the scene is still active.",
    };
  }

  if (lowerMessage.includes("road hazard") || lowerMessage.includes("animal")) {
    return {
      eventType: "Road hazard detected",
      severity: "High" as const,
      explanation: `${sourceLabel} includes a possible road hazard or unusual road user. This can cause sudden braking or unsafe avoidance movements and should be verified by an officer.`,
      recommendation: "Notify traffic police, verify the hazard in the uploaded clip, and prepare road assistance if the hazard remains present.",
    };
  }

  if (lowerMessage.includes("crowded traffic") || vulnerableCount > 0) {
    return {
      eventType: "Crowded traffic with vulnerable road users",
      severity: "Medium" as const,
      explanation: `${sourceLabel} shows dense movement around vulnerable road users. This requires officer attention because pedestrians, bicycles, motorbikes, or animals may be exposed to vehicle movement.`,
      recommendation: "Review the captured frame and nearby video segment, then decide whether to send traffic guidance, road safety warning, or officer dispatch.",
    };
  }

  return {
    eventType: "Possible emergency interaction",
    severity: "High" as const,
    explanation: `${sourceLabel} contains close or unusual movement relationships between road users. The AI is escalating the clip because it may involve an emergency manoeuvre, near miss, or incident context.`,
    recommendation: "Report the emergency candidate to traffic police and verify the video before any enforcement or emergency response decision.",
  };
}

type EstimatedMapLocation = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  description: string;
};

type LocationEstimate = {
  location: EstimatedMapLocation;
  confidence: number;
  method: string;
  evidence: string[];
  verified: boolean;
};

const DEFAULT_OFFLINE_LOCATION: EstimatedMapLocation = {
  id: "UNVERIFIED-DEFAULT",
  name: "Location not verified",
  lat: 13.7709,
  lng: 109.2229,
  description: "Default map centre. Add a location clue or GPS-style filename to move the marker anywhere in the world.",
};

const WORLD_LOCATION_HINTS: Array<{ location: EstimatedMapLocation; keywords: string[] }> = [
  {
    location: { id: "VN-QN", name: "Quy Nhơn, Bình Định, Vietnam", lat: 13.7709, lng: 109.2229, description: "City-level match from the filename or location clue." },
    keywords: ["quy nhon", "quy-nhon", "binh dinh", "bình định", "qn"],
  },
  {
    location: { id: "VN-DN", name: "Đà Nẵng, Vietnam", lat: 16.0471, lng: 108.2068, description: "City-level match from the filename or location clue." },
    keywords: ["da nang", "danang", "đà nẵng", "dragon bridge", "cau rong", "cầu rồng", "han river", "song han"],
  },
  {
    location: { id: "VN-HCM", name: "Ho Chi Minh City, Vietnam", lat: 10.7769, lng: 106.7009, description: "City-level match from the filename or location clue." },
    keywords: ["ho chi minh", "hcm", "saigon", "sai gon", "sài gòn"],
  },
  {
    location: { id: "VN-HN", name: "Hà Nội, Vietnam", lat: 21.0278, lng: 105.8342, description: "City-level match from the filename or location clue." },
    keywords: ["ha noi", "hanoi", "hà nội"],
  },
  {
    location: { id: "VN-HUE", name: "Huế, Vietnam", lat: 16.4637, lng: 107.5909, description: "City-level match from the filename or location clue." },
    keywords: ["hue", "huế"],
  },
  {
    location: { id: "VN-NT", name: "Nha Trang, Vietnam", lat: 12.2388, lng: 109.1967, description: "City-level match from the filename or location clue." },
    keywords: ["nha trang"],
  },
  {
    location: { id: "VN-HA", name: "Hội An, Vietnam", lat: 15.8801, lng: 108.338, description: "City-level match from the filename or location clue." },
    keywords: ["hoi an", "hội an"],
  },
];

const CAMERA_KEYWORDS: Array<{ cameraId: string; keywords: string[] }> = [
  { cameraId: "QN-CAM-001", keywords: ["le loi", "tran cao van", "nguyen hue", "nga 5", "five way"] },
  { cameraId: "QN-CAM-002", keywords: ["nguyen tat thanh", "tran thi ky", "ntt"] },
  { cameraId: "QN-CAM-003", keywords: ["mai xuan thuong", "old centre", "le loi"] },
  { cameraId: "QN-CAM-004", keywords: ["tay son", "an duong vuong", "tourism route"] },
  { cameraId: "QN-CAM-005", keywords: ["xuan dieu", "mui tan", "coastal", "roundabout"] },
];

function normaliseText(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9.\-+,]+/g, " ").trim();
}

function parseCoordinateHint(value: string): LocationEstimate | null {
  const match = value.match(/(-?\d{1,2}\.\d{3,})[^\d-]+(-?\d{1,3}\.\d{3,})/);
  if (!match) return null;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return {
    location: { id: "COORDINATE-HINT", name: `Coordinates ${lat.toFixed(5)}, ${lng.toFixed(5)}`, lat, lng, description: "GPS-style coordinate extracted from filename or typed clue." },
    confidence: 0.9,
    method: "GPS-style coordinate clue",
    evidence: [`latitude ${lat.toFixed(5)}`, `longitude ${lng.toFixed(5)}`],
    verified: true,
  };
}

function estimateLocationFromText(text: string): LocationEstimate | null {
  const normalised = normaliseText(text);
  const coordinate = parseCoordinateHint(text);
  if (coordinate) return coordinate;

  for (const item of CAMERA_KEYWORDS) {
    const matched = item.keywords.find((keyword) => normalised.includes(normaliseText(keyword)));
    if (!matched) continue;
    const camera = quyNhonCameras.find((candidate) => candidate.id === item.cameraId);
    if (!camera) continue;
    return {
      location: { id: camera.id, name: camera.name, lat: camera.lat, lng: camera.lng, description: camera.road },
      confidence: 0.86,
      method: "Known Quy Nhơn camera name match",
      evidence: [`matched camera keyword: ${matched}`],
      verified: true,
    };
  }

  for (const item of WORLD_LOCATION_HINTS) {
    const matched = item.keywords.find((keyword) => normalised.includes(normaliseText(keyword)));
    if (!matched) continue;
    return {
      location: item.location,
      confidence: 0.78,
      method: "City or landmark clue from filename/text",
      evidence: [`matched location keyword: ${matched}`],
      verified: true,
    };
  }

  return null;
}

function buildLocationEstimate(fileName: string, detections: Detection[]): LocationEstimate {
  const directTextMatch = estimateLocationFromText(fileName);
  if (directTextMatch) return directTextMatch;

  const counts = getCounts(detections);
  const trafficDensity = counts.car + counts.motorbike + counts.bike + counts.bus + counts.truck;
  const evidence: string[] = [];
  if (trafficDensity > 0) evidence.push(`${trafficDensity} road user(s) detected`);
  if (counts.motorbike > counts.car) evidence.push("motorbike-heavy traffic pattern");
  if (counts.pedestrian > 0 || counts.bike > 0) evidence.push("pedestrian/bike activity detected");

  return {
    location: DEFAULT_OFFLINE_LOCATION,
    confidence: detections.length > 0 ? 0.24 : 0.12,
    method: "No reliable geolocation evidence",
    evidence: evidence.length > 0 ? evidence : ["no GPS, camera ID, landmark, or location clue detected"],
    verified: false,
  };
}

function cameraToEstimate(camera: QuyNhonCamera): LocationEstimate {
  return {
    location: { id: camera.id, name: camera.name, lat: camera.lat, lng: camera.lng, description: camera.road },
    confidence: 0.95,
    method: "Manual camera location selection",
    evidence: [`selected known camera: ${camera.id}`],
    verified: true,
  };
}

export default function OfflineVideoMonitorDashboard() {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const uploadedMarkerRef = useRef<any>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modelRef = useRef<ModelLike | null>(null);
  const detectTimerRef = useRef<number | null>(null);
  const analysingRef = useRef(false);
  const alertCooldownRef = useRef(0);
  const previousFrameDetectionsRef = useRef<Detection[]>([]);
  const analysedFrameCountRef = useRef(0);

  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoName, setVideoName] = useState("No video selected");
  const [modelStatus, setModelStatus] = useState<ModelStatus>("loading");
  const [modelError, setModelError] = useState<string | null>(null);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [relationships, setRelationships] = useState<RelationshipEdge[]>([]);
  const [showOverlay, setShowOverlay] = useState(true);
  const [minScore, setMinScore] = useState(0.22);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [isAnalysing, setIsAnalysing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("");
  const [videoError, setVideoError] = useState<string | null>(null);
  const [showMapInfo, setShowMapInfo] = useState(false);
  const [showCameraList, setShowCameraList] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [panelExpanded, setPanelExpanded] = useState(false);
  const [isLeftNavOpen, setIsLeftNavOpen] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [locationEstimate, setLocationEstimate] = useState<LocationEstimate>(() => buildLocationEstimate("", []));
  const [locationClue, setLocationClue] = useState("");
  const [isLocating, setIsLocating] = useState(false);

  const counts = useMemo(() => getCounts(detections), [detections]);
  const vulnerableCount = counts.pedestrian + counts.bike + counts.animal;
  const highRiskEdges = relationships.filter((edge) => edge.risk === "high").length;
  const shouldTriggerVlm = detections.length >= 6 || relationships.length >= 5 || highRiskEdges > 0 || vulnerableCount > 0;
  const averageConfidence = detections.length > 0 ? Math.round((detections.reduce((sum, detection) => sum + detection.score, 0) / detections.length) * 100) : 0;
  const currentWarningMessage = useMemo(() => getOfflineWarningMessage(detections, relationships, videoName), [detections, relationships, videoName]);
  const uploadLocation = locationEstimate.location;
  const locationConfidenceLabel = `${Math.round(locationEstimate.confidence * 100)}%`;
  const floatingLeftClass = isLeftNavOpen ? "lg:left-[8.75rem]" : "lg:left-16";

  const clearDetectionTimer = useCallback(() => {
    if (detectTimerRef.current !== null) {
      window.clearTimeout(detectTimerRef.current);
      detectTimerRef.current = null;
    }
  }, []);

  const runVideoDetection = useCallback(async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const model = modelRef.current;

    if (!analysingRef.current || !video || !canvas || !model || modelStatus !== "ready") return;
    if (video.paused || video.ended || video.readyState < 2) {
      if (analysingRef.current) detectTimerRef.current = window.setTimeout(runVideoDetection, 900);
      return;
    }

    try {
      analysedFrameCountRef.current += 1;
      const useDetailPass = analysedFrameCountRef.current % 4 === 1;
      const filtered = await runVideoFrameDetection(model, video, minScore, useDetailPass);
      const stableFiltered = stabiliseDetections(filtered, previousFrameDetectionsRef.current);
      previousFrameDetectionsRef.current = stableFiltered;
      const nextEdges = buildRelationshipEdges(stableFiltered, video.videoWidth || 1280, video.videoHeight || 720);
      setDetections(stableFiltered);
      setRelationships(nextEdges);
      drawOverlay(canvas, video, stableFiltered, nextEdges, showOverlay);
      setLastUpdated(new Date().toLocaleTimeString());
      setVideoError(null);

      const nextLocation = buildLocationEstimate(videoName, filtered);
      setLocationEstimate((current) => {
        if (!nextLocation.verified) return current;
        return nextLocation.location.id !== current.location.id || nextLocation.confidence > current.confidence + 0.06 ? nextLocation : current;
      });
    } catch (error) {
      setVideoError(error instanceof Error ? error.message : "The AI detector could not analyse this video frame.");
    } finally {
      if (analysingRef.current) detectTimerRef.current = window.setTimeout(runVideoDetection, 1100);
    }
  }, [minScore, modelStatus, showOverlay, videoName]);

  const handleVideoUpload = (file: File | null) => {
    clearDetectionTimer();
    analysingRef.current = false;
    setIsAnalysing(false);
    setDetections([]);
    setRelationships([]);
    setAlertMessage(null);
    setLastUpdated("");
    setVideoError(null);
    previousFrameDetectionsRef.current = [];
    analysedFrameCountRef.current = 0;

    if (videoUrl) URL.revokeObjectURL(videoUrl);

    if (!file) {
      setVideoUrl(null);
      setVideoName("No video selected");
      setLocationEstimate(buildLocationEstimate("", []));
      setLocationClue("");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setVideoUrl(objectUrl);
    setVideoName(file.name);
    setLocationEstimate(buildLocationEstimate(file.name, []));
    setLocationClue(file.name.replace(/\.[^.]+$/, ""));
    setPanelOpen(true);
  };


  const locateVideoOnWorldMap = async () => {
    const query = locationClue.trim();
    if (!query) {
      setVideoError("Add a city, road name, landmark, camera ID, or GPS-style coordinates before locating the video.");
      return;
    }

    const localEstimate = estimateLocationFromText(query);
    if (localEstimate) {
      setLocationEstimate(localEstimate);
      setVideoError(null);
      return;
    }

    try {
      setIsLocating(true);
      const response = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
      const result = (await response.json()) as { displayName?: string; lat?: number; lng?: number; error?: string };
      if (!response.ok) throw new Error(result.error ?? "The map search service could not be reached.");
      if (typeof result.lat !== "number" || typeof result.lng !== "number" || !result.displayName) {
        throw new Error("Invalid coordinates returned by the map search service.");
      }

      const lat = result.lat;
      const lng = result.lng;

      setLocationEstimate({
        location: { id: "GEOCODED-LOCATION", name: result.displayName, lat, lng, description: "Map search result from the location clue." },
        confidence: 0.82,
        method: "AI-assisted text clue + world map geocoding",
        evidence: [`location clue: ${query}`, "geocoded on world map"],
        verified: true,
      });
      setVideoError(null);
    } catch (error) {
      setVideoError(error instanceof Error ? error.message : "The location search failed.");
    } finally {
      setIsLocating(false);
    }
  };

  const setUploadedVideoToCameraLocation = (camera: QuyNhonCamera) => {
    setLocationEstimate(cameraToEstimate(camera));
    setLocationClue(camera.name);
    setPanelOpen(true);
  };

  const startAnalysis = () => {
    const video = videoRef.current;
    if (!videoUrl || !video) {
      setVideoError("Upload a recorded traffic video first.");
      return;
    }
    analysingRef.current = true;
    setIsAnalysing(true);
    video.play().catch(() => setVideoError("The browser could not autoplay the video. Press play on the video first."));
  };

  const pauseAnalysis = () => {
    analysingRef.current = false;
    setIsAnalysing(false);
    clearDetectionTimer();
    videoRef.current?.pause();
  };

  const restartVideo = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video) return;
    video.currentTime = 0;
    setDetections([]);
    setRelationships([]);
    if (canvas) drawOverlay(canvas, video, [], [], false);
  };

  useEffect(() => {
    let cancelled = false;
    async function loadModel() {
      try {
        setModelStatus("loading");
        const model = await getTrafficObjectDetector();
        if (!cancelled) {
          modelRef.current = model as ModelLike;
          setModelStatus("ready");
        }
      } catch (error) {
        if (!cancelled) {
          setModelStatus("error");
          setModelError(error instanceof Error ? error.message : "Unknown model loading error");
        }
      }
    }
    loadModel();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    analysingRef.current = isAnalysing;
    if (isAnalysing) runVideoDetection();
    return clearDetectionTimer;
  }, [clearDetectionTimer, isAnalysing, runVideoDetection]);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas) drawOverlay(canvas, video, detections, relationships, showOverlay);
  }, [detections, panelExpanded, relationships, showOverlay]);

  useEffect(() => {
    let disposed = false;
    async function setupMap() {
      if (!mapContainerRef.current || mapRef.current) return;
      const L = await import("leaflet");
      if (disposed || !mapContainerRef.current) return;

      const map = L.map(mapContainerRef.current, {
        center: [uploadLocation.lat, uploadLocation.lng],
        zoom: 14,
        zoomControl: false,
        scrollWheelZoom: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      const uploadIcon = L.divIcon({
        className: "traffic-camera-marker",
        html: `<div style="width:38px;height:38px;border-radius:999px;background:#0f766e;display:flex;align-items:center;justify-content:center;color:white;font-size:10px;font-weight:900;box-shadow:0 16px 30px rgba(15,23,42,.26);border:3px solid white;">VIDEO</div>`,
        iconSize: [38, 38],
        iconAnchor: [19, 19],
      });
      uploadedMarkerRef.current = L.marker([uploadLocation.lat, uploadLocation.lng], { icon: uploadIcon }).addTo(map);
      uploadedMarkerRef.current.bindPopup("<strong>Uploaded traffic video</strong><br/>Location is updated after upload or location search.");
      uploadedMarkerRef.current.on("click", () => setPanelOpen(true));

      quyNhonCameras.slice(1).forEach((camera) => {
        const icon = L.divIcon({
          className: "traffic-camera-marker",
          html: `<div style="width:30px;height:30px;border-radius:999px;background:#94a3b8;display:flex;align-items:center;justify-content:center;color:white;font-size:9px;font-weight:900;box-shadow:0 14px 26px rgba(15,23,42,.18);border:3px solid white;opacity:.82;">CCTV</div>`,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        });
        L.marker([camera.lat, camera.lng], { icon }).addTo(map).bindPopup(`<strong>${camera.name}</strong><br/>Reference live-camera location`);
      });

      mapRef.current = map;
    }
    setupMap();
    return () => {
      disposed = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !uploadedMarkerRef.current) return;
    const position: [number, number] = [uploadLocation.lat, uploadLocation.lng];
    uploadedMarkerRef.current.setLatLng(position);
    uploadedMarkerRef.current.setPopupContent(`<strong>Uploaded traffic video</strong><br/>${locationEstimate.verified ? "Estimated location" : "Unverified location"}: ${uploadLocation.name}<br/>Confidence: ${Math.round(locationEstimate.confidence * 100)}%`);
    mapRef.current.setView(position, 15, { animate: true });
  }, [locationEstimate.confidence, locationEstimate.verified, uploadLocation.lat, uploadLocation.lng, uploadLocation.name]);

  useEffect(() => {
    const readLeftNavState = () => setIsLeftNavOpen(document.body.dataset.leftNavOpen === "true");
    readLeftNavState();
    window.addEventListener("traffic-left-nav-change", readLeftNavState);
    return () => window.removeEventListener("traffic-left-nav-change", readLeftNavState);
  }, []);

  useEffect(() => {
    const readNotificationSetting = () => {
      const enabled = readWarningAlertsEnabled();
      if (enabled) alertCooldownRef.current = 0;
      setNotificationsEnabled(enabled);
    };
    readNotificationSetting();
    window.addEventListener("traffic-notifications-change", readNotificationSetting);
    return () => window.removeEventListener("traffic-notifications-change", readNotificationSetting);
  }, []);

  const queueOfflineVideoReviewCase = useCallback((message: string) => {
    const createdAt = new Date();
    const detectedObjectLabels = buildDetectedObjectLabels(counts);
    const evidenceImageUrl = captureVideoEvidenceFrame(videoRef.current, canvasRef.current);
    const vehicleCount = counts.car + counts.motorbike + counts.bike + counts.bus + counts.truck;
    const emergencyBrief = buildOfflineOfficerEmergencyBrief(videoName, message, vehicleCount, relationships.length, vulnerableCount);

    saveOfficerReviewCase({
      id: `EVR-VIDEO-${createdAt.getTime()}`,
      location: uploadLocation.name,
      eventType: emergencyBrief.eventType,
      confidence: Math.max(55, averageConfidence || Math.round(locationEstimate.confidence * 100)),
      severity: emergencyBrief.severity,
      aiDecision: "Report to officer review",
      reviewStatus: "Needs human review",
      weather: "Unknown from uploaded video",
      trafficDensity: relationships.length >= 6 || vehicleCount >= 9 ? "High traffic density" : "Medium traffic density",
      detectedObjects: detectedObjectLabels,
      evidence: [
        "uploaded video frame captured at alert time",
        `${vehicleCount} vehicle-class object(s) detected`,
        `${relationships.length} relationship graph edge(s) detected`,
        `estimated location confidence ${Math.round(locationEstimate.confidence * 100)}%`,
        message,
      ],
      explanation: emergencyBrief.explanation,
      recommendation: emergencyBrief.recommendation,
      timestamp: createdAt.toLocaleString(),
      createdAt: createdAt.toISOString(),
      cameraId: locationEstimate.location.id,
      alertMessage: message,
      evidenceImageUrl,
      sourceType: "offline-video",
      sourceId: `offline-${videoName}-${locationEstimate.location.id}`,
    });
  }, [averageConfidence, counts, locationEstimate, relationships.length, uploadLocation.name, videoName, vulnerableCount]);

  useEffect(() => {
    if (!currentWarningMessage) return;
    if (Date.now() - alertCooldownRef.current < 20000) return;

    alertCooldownRef.current = Date.now();
    queueOfflineVideoReviewCase(currentWarningMessage);

    if (!notificationsEnabled || !readWarningAlertsEnabled()) return;
    setAlertMessage(currentWarningMessage);
    requestBrowserNotification("Offline traffic video alert", currentWarningMessage);
    speakAlert(currentWarningMessage);
  }, [currentWarningMessage, notificationsEnabled, queueOfflineVideoReviewCase]);

  useEffect(() => {
    const handleTestWarning = () => {
      const enabled = readWarningAlertsEnabled();
      setNotificationsEnabled(enabled);
      if (!enabled) {
        setAlertMessage(null);
        return;
      }
      const message = `Test warning alert in the offline video monitor. Warning alerts are working.`;
      alertCooldownRef.current = Date.now();
      setAlertMessage(message);
      requestBrowserNotification("Offline traffic video test alert", message);
      speakAlert(message);
    };

    window.addEventListener("traffic-warning-test", handleTestWarning);
    return () => window.removeEventListener("traffic-warning-test", handleTestWarning);
  }, []);

  useEffect(() => {
    if (!alertMessage) return;
    const timeout = window.setTimeout(() => setAlertMessage(null), 5000);
    return () => window.clearTimeout(timeout);
  }, [alertMessage]);

  useEffect(() => {
    if (!notificationsEnabled) {
      setAlertMessage(null);
      return;
    }
    alertCooldownRef.current = 0;
  }, [notificationsEnabled]);

  useEffect(() => {
    return () => {
      clearDetectionTimer();
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [clearDetectionTimer, videoUrl]);

  const zoomIn = () => mapRef.current?.zoomIn();
  const zoomOut = () => mapRef.current?.zoomOut();

  return (
    <div className="relative h-[calc(100vh-89px)] overflow-hidden bg-slate-900 lg:h-screen">
      <div ref={mapContainerRef} className="absolute inset-0 z-0 bg-slate-200" />
      <div className="pointer-events-none absolute inset-0 z-[410] bg-gradient-to-r from-slate-950/20 via-transparent to-slate-950/10" />

      <div className={`absolute left-4 top-4 z-[430] flex max-w-[calc(100%-2rem)] flex-wrap gap-2 transition-[left] duration-300 ${floatingLeftClass}`}>
        <button onClick={zoomIn} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/60 bg-white/95 text-lg font-black text-ink shadow-soft backdrop-blur-xl transition hover:bg-teal-50 hover:text-coast" aria-label="Zoom in">+</button>
        <button onClick={zoomOut} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/60 bg-white/95 text-lg font-black text-ink shadow-soft backdrop-blur-xl transition hover:bg-teal-50 hover:text-coast" aria-label="Zoom out">−</button>
        <button onClick={() => { setShowMapInfo((value) => !value); setShowCameraList(false); }} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-black shadow-soft backdrop-blur-xl transition ${showMapInfo ? "border-teal-200 bg-teal-50 text-coast" : "border-white/60 bg-white/95 text-ink hover:bg-teal-50"}`}><CivicIcon name="map" className="h-4 w-4" /> Offline Traffic Map</button>
        <button onClick={() => { setShowCameraList((value) => !value); setShowMapInfo(false); }} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-black shadow-soft backdrop-blur-xl transition ${showCameraList ? "border-teal-200 bg-teal-50 text-coast" : "border-white/60 bg-white/95 text-ink hover:bg-teal-50"}`}><CivicIcon name="video" className="h-4 w-4" /> Upload video feed</button>
        <button onClick={restartVideo} className="rounded-full border border-white/60 bg-white/95 px-4 py-2 text-xs font-black text-ink shadow-soft backdrop-blur-xl transition hover:bg-teal-50">↺ Restart</button>
      </div>

      {showMapInfo ? (
        <div className={`absolute left-4 top-[5.2rem] z-[430] w-[min(430px,calc(100%-2rem))] rounded-[2rem] border border-white/60 bg-white/95 p-5 shadow-soft backdrop-blur-xl transition-[left] duration-300 ${floatingLeftClass}`}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.26em] text-coast">Offline Traffic Map</p>
              <h1 className="mt-2 text-2xl font-black leading-tight text-ink">Recorded video monitoring</h1>
              <p className="mt-2 text-sm leading-6 text-slate-600">Upload a recorded traffic video. The system treats it like a live camera feed, runs AI detection while the video plays, and keeps the evidence linked to the map.</p>
            </div>
            <button onClick={() => setShowMapInfo(false)} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-600 hover:bg-slate-200">Close</button>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3 text-center text-xs">
            <div className="rounded-2xl bg-slate-50 p-3"><p className="text-lg font-black text-ink">1</p><p className="font-bold text-slate-500">Uploaded feed</p></div>
            <div className="rounded-2xl bg-slate-50 p-3"><p className="text-lg font-black text-ink">{detections.length}</p><p className="font-bold text-slate-500">Objects</p></div>
            <div className="rounded-2xl bg-slate-50 p-3"><p className="text-lg font-black text-ink">{relationships.length}</p><p className="font-bold text-slate-500">Graph edges</p></div>
          </div>
        </div>
      ) : null}

      {showCameraList ? (
        <div className={`absolute left-4 top-[5.2rem] z-[430] w-[min(430px,calc(100%-2rem))] rounded-[2rem] border border-white/60 bg-white/95 p-5 shadow-soft backdrop-blur-xl transition-[left] duration-300 ${floatingLeftClass}`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-coast">Upload video feed</p>
              <h2 className="mt-2 text-xl font-black text-ink">Manual recorded video</h2>
              <p className="mt-1 text-sm font-semibold text-slate-500">Choose a local traffic video and monitor it like a live camera feed.</p>
            </div>
            <button onClick={() => setShowCameraList(false)} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-600 hover:bg-slate-200">Close</button>
          </div>
          <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-teal-200 bg-teal-50/60 p-6 text-center transition hover:bg-teal-50">
            <CivicIcon name="video" className="h-8 w-8 text-lagoon" />
            <span className="mt-3 text-base font-black text-ink">Upload recorded traffic video</span>
            <span className="mt-1 text-xs font-semibold text-slate-500">MP4, MOV, WEBM, or browser-supported video</span>
            <input type="file" accept="video/*" className="hidden" onChange={(event) => handleVideoUpload(event.target.files?.[0] ?? null)} />
          </label>
          <p className="mt-4 rounded-2xl bg-slate-50 p-3 text-sm font-bold text-slate-600">Selected file: {videoName}</p>
        </div>
      ) : null}

      {alertMessage ? (
        <div className={`absolute left-4 right-4 top-[5.2rem] z-[460] rounded-[2rem] border border-red-200 bg-red-50 p-5 text-red-800 shadow-soft backdrop-blur-xl transition-[left] duration-300 lg:right-[30rem] lg:top-4 ${floatingLeftClass}`}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em]">Emergency Warning</p>
              <p className="mt-2 text-base font-black">{alertMessage}</p>
              <p className="mt-1 text-xs leading-5">This popup closes automatically in 5 seconds. Evidence is still saved for human review.</p>
            </div>
            <button onClick={() => setAlertMessage(null)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-100 text-lg font-black text-red-700 transition hover:bg-red-200" aria-label="Close emergency warning">×</button>
          </div>
          <button onClick={() => notificationsEnabled && speakAlert(alertMessage)} disabled={!notificationsEnabled} className="mt-4 rounded-full bg-red-700 px-4 py-2 text-sm font-black text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600">
            {notificationsEnabled ? "Play voice alert" : "Notifications off"}
          </button>
        </div>
      ) : null}

      {!panelOpen ? (
        <button onClick={() => setPanelOpen(true)} className="absolute right-4 top-4 z-[430] rounded-full border border-white/60 bg-white/95 px-4 py-2 text-xs font-black text-ink shadow-soft backdrop-blur-xl transition hover:bg-teal-50">Open video panel</button>
      ) : null}

      {panelOpen ? (
        <section className={`overflow-hidden border border-white/60 bg-white/95 shadow-soft backdrop-blur-xl transition-all duration-300 ${panelExpanded ? "fixed inset-0 z-[3000] rounded-none" : "absolute bottom-4 right-4 top-4 z-[430] w-[min(500px,calc(100%-2rem))] rounded-[2rem]"}`}>
          <div className="flex h-full flex-col">
            <div className="border-b border-slate-200 px-5 py-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.24em] text-coast">Manual video monitoring</p>
                  <h2 className="mt-2 text-xl font-black leading-tight text-ink">Recorded traffic video feed</h2>
                  <p className="mt-1 text-xs leading-5 text-slate-500">Upload a video and monitor it with the same AI pipeline used on the live map.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setPanelExpanded((value) => !value)} className="rounded-full bg-slate-100 px-3 py-2 text-xs font-black text-slate-600 transition hover:bg-slate-200" aria-label="Expand video panel">
                    {panelExpanded ? "Exit full screen" : "Full screen"}
                  </button>
                  <button onClick={() => setPanelOpen(false)} className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-lg font-black text-slate-600 transition hover:bg-slate-200" aria-label="Close video panel">×</button>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-teal-200 bg-teal-50/60 p-6 text-center transition hover:bg-teal-50">
                <CivicIcon name="video" className="h-8 w-8 text-lagoon" />
                <span className="mt-3 text-base font-black text-ink">Upload recorded traffic video</span>
                <span className="mt-1 text-sm font-semibold text-slate-500">The video will be analysed frame-by-frame while it plays.</span>
                <input type="file" accept="video/*" className="hidden" onChange={(event) => handleVideoUpload(event.target.files?.[0] ?? null)} />
              </label>

              <p className="mt-4 rounded-2xl bg-slate-50 p-3 text-sm font-bold text-slate-600">Selected file: {videoName}</p>

              <div className={`mt-4 rounded-3xl border p-4 text-base leading-7 ${locationEstimate.verified ? "border-slate-200 bg-teal-50/70 text-slate-700" : "border-orange-200 bg-orange-50 text-orange-900"}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-black text-ink">AI-assisted video location estimate</p>
                    <p className="mt-1 text-base"><span className="font-black text-coast">{uploadLocation.name}</span> · confidence {locationConfidenceLabel}</p>
                    {locationEstimate.verified ? <p className="mt-1 text-base font-semibold text-slate-600">{locationEstimate.method}</p> : null}
                  </div>
                  <span className={`rounded-full px-3.5 py-1.5 text-sm font-black ${locationEstimate.verified ? "bg-emerald-100 text-emerald-700" : "bg-orange-100 text-orange-700"}`}>
                    {locationEstimate.verified ? "Verified clue" : "Needs clue"}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {locationEstimate.evidence.map((item) => (
                    <span key={item} className="rounded-full bg-white px-3 py-1.5 text-sm font-bold text-slate-600">{item}</span>
                  ))}
                </div>
                <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_auto]">
                  <input
                    value={locationClue}
                    onChange={(event) => setLocationClue(event.target.value)}
                    placeholder="Example: Da Nang Dragon Bridge or 16.0471, 108.2068"
                    className="rounded-2xl border border-white bg-white px-4 py-3 text-base font-bold text-slate-700 outline-none ring-0 transition focus:border-teal-300"
                  />
                  <button onClick={locateVideoOnWorldMap} disabled={isLocating} className="rounded-2xl bg-coast px-4 py-3 text-base font-black text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-300">
                    {isLocating ? "Locating..." : "AI locate on map"}
                  </button>
                </div>
                <div className="mt-3">
                  <label className="text-base font-black uppercase tracking-[0.12em] text-slate-500">Or choose a known Quy Nhơn camera</label>
                  <select
                    value={locationEstimate.location.id.startsWith("QN-CAM") ? locationEstimate.location.id : ""}
                    onChange={(event) => {
                      const camera = quyNhonCameras.find((item) => item.id === event.target.value);
                      if (camera) setUploadedVideoToCameraLocation(camera);
                    }}
                    className="mt-2 w-full rounded-2xl border border-white bg-white px-4 py-3 text-base font-bold text-slate-700 outline-none focus:border-teal-300"
                  >
                    <option value="">Select known camera...</option>
                    {quyNhonCameras.map((camera) => (
                      <option key={camera.id} value={camera.id}>{camera.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={`mt-4 overflow-hidden border border-slate-200 bg-black ${panelExpanded ? "mx-auto w-full max-w-[1500px] rounded-2xl" : "rounded-3xl"}`}>
                <div className="relative flex justify-center bg-black">
                  {videoUrl ? (
                    <video
                      ref={videoRef}
                      src={videoUrl}
                      controls
                      muted
                      playsInline
                      className={`block w-full bg-black ${panelExpanded ? "max-h-[calc(100vh-13rem)] object-contain" : ""}`}
                      onPlay={() => { analysingRef.current = true; setIsAnalysing(true); }}
                      onPause={() => { analysingRef.current = false; setIsAnalysing(false); }}
                      onEnded={() => { analysingRef.current = false; setIsAnalysing(false); }}
                      onLoadedMetadata={() => {
                        const video = videoRef.current;
                        const canvas = canvasRef.current;
                        if (video && canvas) drawOverlay(canvas, video, [], [], false);
                      }}
                    />
                  ) : (
                    <div className="flex aspect-video items-center justify-center bg-slate-950 p-8 text-center text-sm font-bold text-slate-400">
                      Upload a recorded traffic video to start offline monitoring.
                    </div>
                  )}
                  <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
                  <div className="absolute right-3 top-3 rounded-full bg-orange-600 px-3 py-1 text-xs font-black text-white shadow-lg">RECORDED</div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button onClick={() => setPanelExpanded((value) => !value)} className="rounded-full bg-ink px-4 py-2 text-sm font-black text-white transition hover:bg-slate-800">
                  {panelExpanded ? "Exit full screen" : "Full screen video"}
                </button>
                <button onClick={startAnalysis} className="rounded-full bg-coast px-4 py-2 text-sm font-black text-white transition hover:bg-teal-700">Start monitoring</button>
                <button onClick={pauseAnalysis} className="rounded-full bg-slate-100 px-4 py-2 text-sm font-black text-slate-700 transition hover:bg-slate-200">Pause</button>
                <button onClick={restartVideo} className="rounded-full bg-slate-100 px-4 py-2 text-sm font-black text-slate-700 transition hover:bg-slate-200">Restart</button>
                <label className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700">
                  <input type="checkbox" checked={showOverlay} onChange={(event) => setShowOverlay(event.target.checked)} className="h-4 w-4 accent-teal-700" /> Show AI boxes
                </label>
              </div>

              <div className="mt-4 rounded-2xl border border-slate-200 p-4">
                <label htmlFor="offline-video-confidence" className="text-base font-black text-ink">Detection confidence filter: {(minScore * 100).toFixed(0)}%</label>
                <input id="offline-video-confidence" type="range" min="0.2" max="0.85" step="0.05" value={minScore} onChange={(event) => setMinScore(Number(event.target.value))} className="mt-3 w-full accent-teal-700" />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-base leading-7">
                <div className="rounded-2xl bg-slate-50 p-3 text-base leading-7"><span className="font-black text-ink">Model:</span> {modelStatus === "ready" ? "Ready" : modelStatus === "loading" ? "Loading" : "Error"}</div>
                <div className="rounded-2xl bg-slate-50 p-3 text-base leading-7"><span className="font-black text-ink">Status:</span> {isAnalysing ? "Monitoring" : "Paused"}</div>
                <div className="rounded-2xl bg-slate-50 p-3 text-base leading-7"><span className="font-black text-ink">Objects:</span> {detections.length}</div>
                <div className="rounded-2xl bg-slate-50 p-3 text-base leading-7"><span className="font-black text-ink">Confidence:</span> {averageConfidence}%</div>
                <div className="rounded-2xl bg-slate-50 p-3 text-base leading-7"><span className="font-black text-ink">Updated:</span> {lastUpdated || "waiting"}</div>
                <div className="rounded-2xl bg-slate-50 p-3 text-base leading-7"><span className="font-black text-ink">Graph:</span> {relationships.length} edges</div>
                <div className="rounded-2xl bg-slate-50 p-3 text-base leading-7"><span className="font-black text-ink">Location:</span> {locationConfidenceLabel}</div>
              </div>

              {modelError ? <p className="mt-4 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700">{modelError}</p> : null}
              {videoError ? <p className="mt-4 rounded-2xl bg-orange-50 p-4 text-sm font-semibold text-orange-800">{videoError}</p> : null}

              <div className="mt-5 overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-blue-50 p-4 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-white shadow-soft"><CivicIcon name="ai" className="h-5 w-5" /></div>
                    <div>
                      <p className="text-base font-black text-ink">Hybrid AI pipeline status</p>
                      <p className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-500">offline detection → graph reasoning → review</p>
                    </div>
                  </div>
                  <span className={`rounded-full px-3.5 py-1.5 text-xs font-black ${shouldTriggerVlm ? "bg-orange-100 text-orange-700" : "bg-emerald-100 text-emerald-700"}`}>
                    {shouldTriggerVlm ? "Escalated" : "Normal"}
                  </span>
                </div>
                <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  {[
                    ["object", "Object Detection", detections.length > 0 ? "Active" : "Waiting"],
                    ["graph", "Relationship Graph", relationships.length > 0 ? "Active" : "Waiting"],
                    ["reasoning", "Complex Reasoning", shouldTriggerVlm ? "Triggered" : "Not needed"],
                    ["officer", "Officer Review", shouldTriggerVlm ? "Required" : "Monitoring"],
                  ].map(([icon, title, status]) => {
                    const active = status === "Active" || status === "Triggered" || status === "Required";
                    return (
                      <div key={title} className={`rounded-2xl border p-3 shadow-sm ${active ? "border-slate-200 bg-white text-ink" : "border-slate-100 bg-white/70 text-slate-500"}`}>
                        <div className="flex items-center gap-2">
                          <CivicIcon name={icon as "object" | "graph" | "reasoning" | "officer"} className="h-5 w-5" />
                          <p className="text-sm font-black">{title}</p>
                        </div>
                        <p className={`mt-2 rounded-full px-3.5 py-1.5 text-center text-sm font-black ${active ? "bg-teal-50 text-coast" : "bg-slate-100 text-slate-500"}`}>{status}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 rounded-3xl border border-sky-100 bg-gradient-to-br from-white via-white to-sky-50 p-4 text-sm leading-7 text-slate-600 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-lagoon"><CivicIcon name="record" className="h-5 w-5" /></div>
                  <div>
                    <p className="text-base font-black text-ink">Explainable Monitoring Record</p>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">transparent evidence for human review</p>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  {Object.entries(counts).map(([name, count]) => (
                    <p key={name} className="rounded-xl border border-slate-100 bg-white p-2 shadow-sm">
                      <span className="mr-1" style={{ color: CLASS_STYLE[name as TrafficClass].stroke }}>●</span>
                      <span className="font-black text-slate-900">{CLASS_STYLE[name as TrafficClass].label}:</span> {count}
                    </p>
                  ))}
                </div>
                <div className="mt-4 rounded-2xl border border-slate-100 bg-white/85 p-3 text-sm leading-7 shadow-sm">
                  <p className="flex items-start gap-2"><CivicIcon name="video" className="mt-1 h-4 w-4 text-lagoon" /> <span><span className="font-black text-ink">Source:</span> Uploaded recorded video</span></p>
                  <p className="flex items-start gap-2"><CivicIcon name="location" className="mt-1 h-4 w-4 text-lagoon" /> <span><span className="font-black text-ink">Estimated map location:</span> {uploadLocation.name} ({locationConfidenceLabel})</span></p>
                  <p className="flex items-start gap-2"><CivicIcon name="map" className="mt-1 h-4 w-4 text-lagoon" /> <span><span className="font-black text-ink">Location evidence:</span> {locationEstimate.verified ? locationEstimate.method : "Unverified. User should add a location clue or select a known camera."}</span></p>
                  <p className="flex items-start gap-2"><CivicIcon name="decision" className="mt-1 h-4 w-4 text-lagoon" /> <span><span className="font-black text-ink">AI decision:</span> <span className={shouldTriggerVlm ? "font-black text-orange-700" : "font-black text-coast"}>{shouldTriggerVlm ? "Complex scene. Send evidence to human review." : "Normal monitoring. Lightweight detector is enough."}</span></span></p>
                  <p className="flex items-start gap-2"><CivicIcon name="evidence" className="mt-1 h-4 w-4 text-lagoon" /> <span><span className="font-black text-ink">Saved evidence:</span> video timestamp, frame, object labels, bounding boxes, confidence scores, and relationship graph.</span></p>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
