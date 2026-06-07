"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CivicIcon from "@/components/CivicIcon";
import { getTrafficObjectDetector } from "@/lib/trafficModel";
import { saveOfficerReviewCase } from "@/lib/trafficReviewQueue";
import { quyNhonCameras, type CameraHealth, type QuyNhonCamera } from "@/data/quyNhonCameras";

type ModelPrediction = { bbox: [number, number, number, number]; class: string; score: number };
type DetectableSource = HTMLImageElement | HTMLCanvasElement;
type ModelLike = { detect: (source: DetectableSource, maxNumBoxes?: number, minScore?: number) => Promise<ModelPrediction[]> };
type TrafficClass = "car" | "motorbike" | "bike" | "pedestrian" | "animal" | "roadObject" | "bus" | "truck";
type SnapshotDetection = { id: string; className: TrafficClass; modelClass: string; score: number; bbox: [number, number, number, number] };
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

function healthClasses(health: CameraHealth) {
  if (health === "attention") return "bg-red-100 text-red-700 ring-red-200";
  if (health === "busy") return "bg-orange-100 text-orange-700 ring-orange-200";
  return "bg-emerald-100 text-emerald-700 ring-emerald-200";
}

function proxiedSnapshotUrl(camera: QuyNhonCamera, tick: number) {
  return `/api/camera-snapshot?url=${encodeURIComponent(camera.snapshotUrl)}&tick=${tick}`;
}

function readWarningAlertsEnabled() {
  if (typeof window === "undefined") return true;
  const stored = window.localStorage.getItem("traffic-notifications-enabled");
  return stored === null ? true : stored === "true";
}

type BusynessVisual = { label: string; color: string; fill: string; radius: number; opacity: number };

function getCameraBaseBusyness(camera: QuyNhonCamera) {
  // The previous version used the camera status as a strong busyness signal.
  // That made some cameras look Busy/Critical even when the live AI saw almost no vehicles.
  // These are now only light priors. The active camera is mainly scored from real detections.
  if (camera.health === "attention") return 0.38;
  if (camera.health === "busy") return 0.34;
  return 0.26;
}

function clampScore(value: number) {
  return Math.min(1, Math.max(0.14, value));
}

function getTrafficWeight(detection: SnapshotDetection) {
  const classWeight: Record<TrafficClass, number> = {
    car: 1,
    motorbike: 0.78,
    bike: 0.55,
    pedestrian: 0.18,
    animal: 0.1,
    roadObject: 0,
    bus: 1.55,
    truck: 1.35,
  };
  const confidenceWeight = Math.min(1, Math.max(0.35, (detection.score - 0.14) / 0.6));
  return classWeight[detection.className] * confidenceWeight;
}

function getActiveCameraBusynessScore(camera: QuyNhonCamera, detections: SnapshotDetection[], edges: RelationshipEdge[]) {
  const weightedTrafficLoad = detections.reduce((sum, detection) => sum + getTrafficWeight(detection), 0);
  const highRiskEdges = edges.filter((edge) => edge.risk === "high").length;
  const mediumRiskEdges = edges.filter((edge) => edge.risk === "medium").length;
  const vehicleLikeCount = detections.filter((detection) => ["car", "motorbike", "bike", "bus", "truck"].includes(detection.className)).length;
  const vulnerableWithTraffic = vehicleLikeCount >= 4 && detections.some((detection) => ["pedestrian", "bike", "animal"].includes(detection.className));

  // No confident traffic evidence should not become Busy just because the camera is tagged busy.
  if (vehicleLikeCount === 0 && highRiskEdges === 0) {
    return Math.min(getCameraBaseBusyness(camera), 0.3);
  }

  const cameraPrior = camera.health === "busy" ? 0.04 : camera.health === "attention" ? 0.03 : 0;
  const loadScore = Math.min(0.54, weightedTrafficLoad * 0.068);
  const relationshipScore = Math.min(0.22, mediumRiskEdges * 0.018 + highRiskEdges * 0.07);
  const vulnerableScore = vulnerableWithTraffic ? 0.045 : 0;

  return clampScore(0.2 + cameraPrior + loadScore + relationshipScore + vulnerableScore);
}

function getSmoothedBusyness(previous: number, next: number) {
  // Rise faster when a real build-up appears, fall slower to avoid flickering labels.
  const alpha = next > previous ? 0.34 : 0.16;
  return clampScore(previous + (next - previous) * alpha);
}

function getBusynessVisual(score: number): BusynessVisual {
  if (score >= 0.82) return { label: "Critical", color: "#dc2626", fill: "rgba(220, 38, 38, 0.30)", radius: 390, opacity: 0.92 };
  if (score >= 0.62) return { label: "Busy", color: "#f97316", fill: "rgba(249, 115, 22, 0.27)", radius: 300, opacity: 0.82 };
  if (score >= 0.4) return { label: "Moderate", color: "#eab308", fill: "rgba(234, 179, 8, 0.22)", radius: 230, opacity: 0.72 };
  return { label: "Normal", color: "#0f766e", fill: "rgba(15, 118, 110, 0.18)", radius: 165, opacity: 0.62 };
}

function getWarningMessage(
  camera: QuyNhonCamera,
  detections: SnapshotDetection[],
  edges: RelationshipEdge[],
  vehicleCount: number,
  vulnerableCount: number,
) {
  const hasHighRiskInteraction = edges.some((edge) => edge.risk === "high");
  const hasAnimal = detections.some((detection) => detection.className === "animal");
  const severeCongestion = vehicleCount >= 9 || edges.length >= 8;
  const crowdedWithVulnerableRoadUsers = vehicleCount >= 6 && vulnerableCount > 0;
  const attentionWithEvidence = camera.health === "attention" && (vehicleCount >= 5 || edges.length >= 3 || vulnerableCount > 0);

  if (hasHighRiskInteraction) {
    return `Emergency risk detected at ${camera.name}. Closely interacting road users may require immediate officer review.`;
  }
  if (hasAnimal) {
    return `Road hazard detected at ${camera.name}. An animal or unusual road user may obstruct traffic and should be checked by an officer.`;
  }
  if (severeCongestion) {
    return `Severe traffic build-up detected at ${camera.name}. Many vehicles are present and traffic police may need to manage flow or investigate a blockage.`;
  }
  if (crowdedWithVulnerableRoadUsers) {
    return `Crowded traffic with vulnerable road users detected at ${camera.name}. Officer review is recommended for pedestrian and two-wheeler safety.`;
  }
  if (attentionWithEvidence) {
    return `High-priority traffic pattern detected at ${camera.name}. Supporting AI evidence suggests officer review is required.`;
  }
  return null;
}

function buildOfficerEmergencyBrief(sourceLabel: string, message: string, vehicleCount: number, relationshipCount: number, vulnerableCount: number) {
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes("severe traffic") || lowerMessage.includes("build-up") || lowerMessage.includes("many vehicles")) {
    return {
      eventType: "Severe traffic build-up",
      severity: "High" as const,
      explanation: `${sourceLabel} is showing a heavy vehicle build-up. The AI counted ${vehicleCount} vehicle-class object(s) and ${relationshipCount} close movement relationship(s). This may indicate congestion, lane blockage, stalled traffic, or a developing incident that requires traffic police attention.`,
      recommendation: "Notify the traffic control officer, check neighbouring camera views, and consider dispatching an officer to manage flow, clear obstacles, or adjust signal timing.",
    };
  }

  if (lowerMessage.includes("road hazard") || lowerMessage.includes("animal")) {
    return {
      eventType: "Road hazard detected",
      severity: "High" as const,
      explanation: `${sourceLabel} contains an unusual road user or obstruction. The scene should be treated as a possible road hazard because it can cause sudden braking, swerving, or secondary accidents.`,
      recommendation: "Report the hazard to traffic police, verify the captured frame, and dispatch road assistance if the object or road user is still present.",
    };
  }

  if (lowerMessage.includes("crowded traffic") || vulnerableCount > 0) {
    return {
      eventType: "Crowded traffic with vulnerable road users",
      severity: "Medium" as const,
      explanation: `${sourceLabel} shows dense traffic with ${vulnerableCount} vulnerable road user signal(s), such as pedestrians, bicycles, motorbikes, or animals. This is not automatically a violation, but it increases accident risk.`,
      recommendation: "Ask an officer to review the situation, monitor pedestrian and two-wheeler movement, and prepare traffic guidance if risk increases.",
    };
  }

  return {
    eventType: "Possible emergency interaction",
    severity: "High" as const,
    explanation: `${sourceLabel} shows close or unusual movement relationships between road users. The AI has not issued a final decision; it is requesting police review because the scene may involve an emergency manoeuvre, near miss, or violation context.`,
    recommendation: "Report the emergency candidate to traffic police, review the screenshot and nearby frames, then decide whether emergency response, traffic guidance, or no action is required.",
  };
}

function getCounts(detections: SnapshotDetection[]) {
  return detections.reduce<Record<TrafficClass, number>>(
    (counts, detection) => {
      counts[detection.className] += 1;
      return counts;
    },
    { car: 0, motorbike: 0, bike: 0, pedestrian: 0, animal: 0, roadObject: 0, bus: 0, truck: 0 },
  );
}

function getCentre(detection: SnapshotDetection) {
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

function detectionPriority(detection: SnapshotDetection) {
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

function getBoxCentreDistance(a: SnapshotDetection, b: SnapshotDetection) {
  const centreA = getCentre(a);
  const centreB = getCentre(b);
  return Math.hypot(centreA.x - centreB.x, centreA.y - centreB.y);
}

function blendBoxes(a: [number, number, number, number], b: [number, number, number, number], newWeight = 0.68) {
  const oldWeight = 1 - newWeight;
  return [
    a[0] * oldWeight + b[0] * newWeight,
    a[1] * oldWeight + b[1] * newWeight,
    a[2] * oldWeight + b[2] * newWeight,
    a[3] * oldWeight + b[3] * newWeight,
  ] as [number, number, number, number];
}

function stabiliseDetections(current: SnapshotDetection[], previous: SnapshotDetection[]) {
  return current.map((detection) => {
    const match = previous
      .filter((candidate) => candidate.className === detection.className)
      .map((candidate) => ({ candidate, score: getIoU(candidate.bbox, detection.bbox) }))
      .sort((a, b) => b.score - a.score)[0];

    if (!match || match.score < 0.24) return detection;

    return {
      ...detection,
      bbox: blendBoxes(match.candidate.bbox, detection.bbox),
      score: Math.min(0.99, detection.score * 0.82 + match.candidate.score * 0.18 + 0.03),
    };
  });
}

function looksLikeRider(person: SnapshotDetection, vehicle: SnapshotDetection) {
  if (person.className !== "pedestrian") return false;
  if (vehicle.className !== "motorbike" && vehicle.className !== "bike") return false;

  const [px, py, pw, ph] = person.bbox;
  const [vx, vy, vw, vh] = vehicle.bbox;
  const personBottom = py + ph;
  const personCenterX = px + pw / 2;
  const vehicleTop = vy;
  const vehicleBottom = vy + vh;
  const vehicleLeft = vx;
  const vehicleRight = vx + vw;
  const overlap = getOverlapRatio(person.bbox, vehicle.bbox);
  const horizontallyInsideVehicle = personCenterX >= vehicleLeft - vw * 0.25 && personCenterX <= vehicleRight + vw * 0.25;
  const seatedOnVehicle = personBottom >= vehicleTop + vh * 0.15 && personBottom <= vehicleBottom + vh * 0.9;
  const similarScale = ph <= vh * 3.8 && pw <= vw * 1.8;

  return (overlap >= 0.08 || (horizontallyInsideVehicle && seatedOnVehicle)) && similarScale;
}

function refineTrafficDetections(detections: SnapshotDetection[], minScore: number, sourceWidth: number, sourceHeight: number) {
  const minObjectArea = Math.max(36, sourceWidth * sourceHeight * 0.000035);
  const sorted = detections
    .filter((detection) => {
      const [x, y, width, height] = detection.bbox;
      const insideFrame = x + width > 0 && y + height > 0 && x < sourceWidth && y < sourceHeight;
      const largeEnough = width >= 5 && height >= 5 && width * height >= minObjectArea;
      return insideFrame && largeEnough && detection.score >= getClassThreshold(detection.className, minScore);
    })
    .sort((a, b) => detectionPriority(b) - detectionPriority(a));

  const deduped: SnapshotDetection[] = [];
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

type MappedPrediction = { prediction: ModelPrediction; offsetX: number; offsetY: number; scaleX: number; scaleY: number };

async function runMultiScaleSnapshotDetection(model: ModelLike, image: HTMLImageElement, minScore: number) {
  const naturalWidth = image.naturalWidth || 1280;
  const naturalHeight = image.naturalHeight || 720;
  const mapped: MappedPrediction[] = [];
  const candidateThreshold = Math.max(0.12, Math.min(0.2, minScore - 0.06));

  async function detectCrop(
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
    context.drawImage(image, sourceX, sourceY, safeWidth, safeHeight, 0, 0, canvas.width, canvas.height);
    const predictions = await model.detect(canvas, 70, threshold);
    predictions.forEach((prediction) => {
      mapped.push({
        prediction,
        offsetX: sourceX,
        offsetY: sourceY,
        scaleX: safeWidth / canvas.width,
        scaleY: safeHeight / canvas.height,
      });
    });
  }

  // Performance-optimised default: one full-frame pass plus one focused lower-road pass.
  // The older version ran many tiled passes, which improved recall but made the website lag.
  const wholeCanvasWidth = Math.min(1440, Math.max(960, Math.round(naturalWidth * 0.95)));
  await detectCrop(0, 0, naturalWidth, naturalHeight, wholeCanvasWidth, candidateThreshold);

  const preliminaryDetections = mapped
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
      } satisfies SnapshotDetection;
    })
    .filter((item): item is SnapshotDetection => Boolean(item));

  const firstPass = refineTrafficDetections(preliminaryDetections, minScore, naturalWidth, naturalHeight);
  const hasEnoughTrafficContext = firstPass.length >= 6 || naturalWidth < 900 || naturalHeight < 500;

  if (!hasEnoughTrafficContext) {
    const roadY = naturalHeight * 0.34;
    const roadHeight = naturalHeight - roadY;
    const roadCanvasWidth = Math.min(1180, Math.max(860, Math.round(naturalWidth * 0.78)));
    await detectCrop(0, roadY, naturalWidth, roadHeight, roadCanvasWidth, Math.max(0.1, candidateThreshold - 0.035), "contrast(1.15) saturate(1.12) brightness(1.03)");
  }

  const initialDetections = mapped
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
      } satisfies SnapshotDetection;
    })
    .filter((item): item is SnapshotDetection => Boolean(item));

  return refineTrafficDetections(initialDetections, minScore, naturalWidth, naturalHeight).slice(0, 55);
}

function buildRelationshipEdges(detections: SnapshotDetection[], imageWidth: number, imageHeight: number) {
  const edges: RelationshipEdge[] = [];
  const threshold = Math.max(100, Math.min(imageWidth, imageHeight) * 0.28);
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

function captureImageEvidenceFrame(image: HTMLImageElement | null, overlay: HTMLCanvasElement | null) {
  if (!image || !image.complete || !image.naturalWidth || !image.naturalHeight) return undefined;

  try {
    const maxEvidenceWidth = 960;
    const scale = Math.min(1, maxEvidenceWidth / image.naturalWidth);
    const evidenceCanvas = document.createElement("canvas");
    evidenceCanvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    evidenceCanvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = evidenceCanvas.getContext("2d");
    if (!context) return undefined;

    context.drawImage(image, 0, 0, evidenceCanvas.width, evidenceCanvas.height);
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

function drawSnapshotOverlay(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  detections: SnapshotDetection[],
  edges: RelationshipEdge[],
  showOverlay: boolean,
) {
  const bounds = image.getBoundingClientRect();
  const displayWidth = Math.max(1, Math.round(bounds.width || image.clientWidth || image.naturalWidth || 1280));
  const displayHeight = Math.max(1, Math.round(bounds.height || image.clientHeight || image.naturalHeight || 720));
  const naturalWidth = image.naturalWidth || displayWidth;
  const naturalHeight = image.naturalHeight || displayHeight;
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

export default function CameraMapDashboard() {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const busynessLayerRef = useRef<any>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fullscreenImageRef = useRef<HTMLImageElement | null>(null);
  const fullscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const modelRef = useRef<ModelLike | null>(null);
  const alertCooldownRef = useRef(0);
  const previousSnapshotDetectionsRef = useRef<SnapshotDetection[]>([]);
  const isDetectingSnapshotRef = useRef(false);
  const lastSnapshotDetectionAtRef = useRef(0);

  const [activeCamera, setActiveCamera] = useState<QuyNhonCamera>(quyNhonCameras[0]);
  const [refreshTick, setRefreshTick] = useState(Date.now());
  const [modelStatus, setModelStatus] = useState<ModelStatus>("loading");
  const [modelError, setModelError] = useState<string | null>(null);
  const [detections, setDetections] = useState<SnapshotDetection[]>([]);
  const [relationships, setRelationships] = useState<RelationshipEdge[]>([]);
  const [showOverlay, setShowOverlay] = useState(true);
  const [minScore, setMinScore] = useState(0.22);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [showMapInfo, setShowMapInfo] = useState(false);
  const [showCameraList, setShowCameraList] = useState(false);
  const [cameraPanelOpen, setCameraPanelOpen] = useState(true);
  const [cameraPanelExpanded, setCameraPanelExpanded] = useState(false);
  const [isLeftNavOpen, setIsLeftNavOpen] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const [cameraBusynessScores, setCameraBusynessScores] = useState<Record<string, number>>(() =>
    Object.fromEntries(quyNhonCameras.map((camera) => [camera.id, getCameraBaseBusyness(camera)])),
  );

  const counts = useMemo(() => getCounts(detections), [detections]);
  const vehicleCount = counts.car + counts.motorbike + counts.bike + counts.bus + counts.truck;
  const vulnerableCount = counts.pedestrian + counts.bike + counts.animal;
  const highRiskEdges = relationships.filter((edge) => edge.risk === "high").length;
  const isComplexScene = detections.length >= 6 || relationships.length >= 5 || highRiskEdges > 0 || vulnerableCount > 0;
  const shouldTriggerVlm = isComplexScene || activeCamera.health === "attention";
  const averageConfidence = detections.length > 0 ? Math.round((detections.reduce((sum, detection) => sum + detection.score, 0) / detections.length) * 100) : 0;
  const rawActiveBusynessScore = useMemo(() => getActiveCameraBusynessScore(activeCamera, detections, relationships), [activeCamera, detections, relationships]);
  const currentBusynessScore = cameraBusynessScores[activeCamera.id] ?? rawActiveBusynessScore;
  const currentBusynessVisual = getBusynessVisual(currentBusynessScore);
  const currentWarningMessage = useMemo(
    () => getWarningMessage(activeCamera, detections, relationships, vehicleCount, vulnerableCount),
    [activeCamera, detections, relationships, vehicleCount, vulnerableCount],
  );
  const snapshotSrc = proxiedSnapshotUrl(activeCamera, refreshTick);

  useEffect(() => {
    setCameraBusynessScores((previousScores) => {
      const previous = previousScores[activeCamera.id] ?? getCameraBaseBusyness(activeCamera);
      const next = getSmoothedBusyness(previous, rawActiveBusynessScore);
      if (Math.abs(next - previous) < 0.008) return previousScores;
      return { ...previousScores, [activeCamera.id]: next };
    });
  }, [activeCamera, rawActiveBusynessScore]);

  const runImageDetection = useCallback(async (targetImage?: HTMLImageElement | null, targetCanvas?: HTMLCanvasElement | null) => {
    const image = targetImage ?? imageRef.current;
    const canvas = targetCanvas ?? canvasRef.current;
    const model = modelRef.current;
    if (!image || !canvas || !model || modelStatus !== "ready") return;
    if (isDetectingSnapshotRef.current) return;
    if (Date.now() - lastSnapshotDetectionAtRef.current < 1800) return;

    try {
      if (!image.complete || !image.naturalWidth || !image.naturalHeight) return;
      isDetectingSnapshotRef.current = true;
      lastSnapshotDetectionAtRef.current = Date.now();

      const filtered = await runMultiScaleSnapshotDetection(model, image, minScore);
      const stableFiltered = stabiliseDetections(filtered, previousSnapshotDetectionsRef.current);
      previousSnapshotDetectionsRef.current = stableFiltered;
      const nextEdges = buildRelationshipEdges(stableFiltered, image.naturalWidth || 1280, image.naturalHeight || 720);
      setDetections(stableFiltered);
      setRelationships(nextEdges);
      drawSnapshotOverlay(canvas, image, stableFiltered, nextEdges, showOverlay);
      setCameraError(null);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (error) {
      setCameraError(error instanceof Error ? error.message : "The AI detector could not analyse this snapshot.");
      drawSnapshotOverlay(canvas, image, [], [], false);
    } finally {
      isDetectingSnapshotRef.current = false;
    }
  }, [minScore, modelStatus, showOverlay]);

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
    const updateVisibility = () => setPageVisible(document.visibilityState !== "hidden");
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    if (!pageVisible) return;
    const interval = window.setInterval(() => setRefreshTick(Date.now()), Math.max(18, activeCamera.refreshSeconds) * 1000);
    return () => window.clearInterval(interval);
  }, [activeCamera, pageVisible]);

  useEffect(() => {
    setDetections([]);
    setRelationships([]);
    setAlertMessage(null);
    setCameraError(null);
    previousSnapshotDetectionsRef.current = [];
    lastSnapshotDetectionAtRef.current = 0;
    setRefreshTick(Date.now());
  }, [activeCamera]);

  useEffect(() => {
    const pairs: Array<[HTMLImageElement | null, HTMLCanvasElement | null]> = [
      [imageRef.current, canvasRef.current],
      [fullscreenImageRef.current, fullscreenCanvasRef.current],
    ];
    pairs.forEach(([image, canvas]) => {
      if (image && canvas) drawSnapshotOverlay(canvas, image, detections, relationships, showOverlay);
    });
  }, [cameraPanelExpanded, detections, relationships, showOverlay]);

  useEffect(() => {
    if (!showOverlay || modelStatus !== "ready") return;
    lastSnapshotDetectionAtRef.current = 0;
    const timeout = window.setTimeout(() => void runImageDetection(), 350);
    return () => window.clearTimeout(timeout);
  }, [minScore, modelStatus]);

  useEffect(() => {
    let disposed = false;
    async function setupMap() {
      if (!mapContainerRef.current || mapRef.current) return;
      const L = await import("leaflet");
      if (disposed || !mapContainerRef.current) return;
      const map = L.map(mapContainerRef.current, {
        center: [13.7709, 109.2229],
        zoom: 14,
        zoomControl: false,
        scrollWheelZoom: true,
      });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      busynessLayerRef.current = L.layerGroup().addTo(map);
      quyNhonCameras.forEach((camera) => {
        const markerColor = camera.health === "attention" ? "#dc2626" : camera.health === "busy" ? "#f97316" : "#0f766e";
        const icon = L.divIcon({
          className: "traffic-camera-marker",
          html: `<div style="width:34px;height:34px;border-radius:999px;background:${markerColor};display:flex;align-items:center;justify-content:center;color:white;font-size:10px;font-weight:900;box-shadow:0 16px 30px rgba(15,23,42,.22);border:3px solid white;">CCTV</div>`,
          iconSize: [34, 34],
          iconAnchor: [17, 17],
        });
        const marker = L.marker([camera.lat, camera.lng], { icon }).addTo(map);
        marker.bindPopup(`<strong>${camera.name}</strong><br/>${camera.road}<br/><span style="font-size:12px;">Click to open live monitoring panel</span>`);
        marker.on("click", () => {
          setActiveCamera(camera);
          setCameraPanelOpen(true);
        });
      });
      mapRef.current = map;
    }
    setupMap();
    return () => {
      disposed = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        busynessLayerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (mapRef.current && activeCamera) {
      mapRef.current.setView([activeCamera.lat, activeCamera.lng], 15, { animate: true });
    }
  }, [activeCamera]);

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

  useEffect(() => {
    let cancelled = false;

    async function renderBusynessLayer() {
      if (!mapRef.current) return;
      const L = await import("leaflet");
      if (cancelled || !mapRef.current) return;

      if (!busynessLayerRef.current) {
        busynessLayerRef.current = L.layerGroup().addTo(mapRef.current);
      }

      busynessLayerRef.current.clearLayers();
      quyNhonCameras.forEach((camera) => {
        const score = cameraBusynessScores[camera.id] ?? getCameraBaseBusyness(camera);
        const visual = getBusynessVisual(score);
        const isActive = camera.id === activeCamera.id;

        L.circle([camera.lat, camera.lng], {
          radius: isActive ? visual.radius + 70 : visual.radius,
          color: visual.color,
          fillColor: visual.fill,
          fillOpacity: isActive ? Math.min(0.45, visual.opacity) : visual.opacity * 0.34,
          opacity: isActive ? 0.9 : 0.48,
          weight: isActive ? 4 : 2,
        }).addTo(busynessLayerRef.current);

        if (isActive || score >= 0.56) {
          const label = `${visual.label} ${Math.round(score * 100)}%`;
          const icon = L.divIcon({
            className: "traffic-busyness-label",
            html: `<div style="padding:7px 10px;border-radius:999px;background:white;border:2px solid ${visual.color};box-shadow:0 14px 30px rgba(15,23,42,.18);font-size:11px;font-weight:900;color:${visual.color};white-space:nowrap;">${label}</div>`,
            iconSize: [110, 32],
            iconAnchor: [55, -18],
          });
          L.marker([camera.lat, camera.lng], { icon, interactive: false }).addTo(busynessLayerRef.current);
        }
      });
    }

    void renderBusynessLayer();
    return () => {
      cancelled = true;
    };
  }, [activeCamera, cameraBusynessScores]);

  const queueCurrentCameraReviewCase = useCallback((message: string) => {
    const createdAt = new Date();
    const detectedObjectLabels = buildDetectedObjectLabels(counts);
    const evidenceImageUrl = captureImageEvidenceFrame(imageRef.current, canvasRef.current);
    const emergencyBrief = buildOfficerEmergencyBrief(activeCamera.name, message, vehicleCount, relationships.length, vulnerableCount);

    saveOfficerReviewCase({
      id: `EVR-LIVE-${activeCamera.id}-${createdAt.getTime()}`,
      location: activeCamera.name,
      eventType: emergencyBrief.eventType,
      confidence: Math.max(55, averageConfidence || Math.round(currentBusynessScore * 100)),
      severity: emergencyBrief.severity,
      aiDecision: "Report to officer review",
      reviewStatus: "Needs human review",
      weather: "Unknown from camera feed",
      trafficDensity: `${currentBusynessVisual.label} traffic area`,
      detectedObjects: detectedObjectLabels,
      evidence: [
        "review frame captured at alert time",
        `${vehicleCount} vehicle-class object(s) detected`,
        `${relationships.length} relationship graph edge(s) detected`,
        `busyness score ${Math.round(currentBusynessScore * 100)}%`,
        message,
      ],
      explanation: emergencyBrief.explanation,
      recommendation: emergencyBrief.recommendation,
      timestamp: createdAt.toLocaleString(),
      createdAt: createdAt.toISOString(),
      cameraId: activeCamera.id,
      alertMessage: message,
      evidenceImageUrl,
      sourceType: "live-camera",
      sourceId: activeCamera.id,
    });
  }, [activeCamera, averageConfidence, counts, currentBusynessScore, currentBusynessVisual.label, relationships.length, vehicleCount, vulnerableCount]);

  useEffect(() => {
    if (!currentWarningMessage) return;
    if (Date.now() - alertCooldownRef.current < 20000) return;

    alertCooldownRef.current = Date.now();
    queueCurrentCameraReviewCase(currentWarningMessage);

    if (!notificationsEnabled || !readWarningAlertsEnabled()) return;
    setAlertMessage(currentWarningMessage);
    requestBrowserNotification("Traffic AI alert", currentWarningMessage);
    speakAlert(currentWarningMessage);
  }, [currentWarningMessage, notificationsEnabled, queueCurrentCameraReviewCase]);

  useEffect(() => {
    const handleTestWarning = () => {
      const enabled = readWarningAlertsEnabled();
      setNotificationsEnabled(enabled);
      if (!enabled) {
        setAlertMessage(null);
        return;
      }
      const message = `Test warning alert at ${activeCamera.name}. Warning alerts are working.`;
      alertCooldownRef.current = Date.now();
      setAlertMessage(message);
      requestBrowserNotification("Traffic AI test alert", message);
      speakAlert(message);
    };

    window.addEventListener("traffic-warning-test", handleTestWarning);
    return () => window.removeEventListener("traffic-warning-test", handleTestWarning);
  }, [activeCamera.name]);

  const zoomIn = () => mapRef.current?.zoomIn();
  const zoomOut = () => mapRef.current?.zoomOut();

  const floatingLeftClass = isLeftNavOpen ? "lg:left-[8.75rem]" : "lg:left-16";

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

  return (
    <div className="relative h-[calc(100vh-89px)] overflow-hidden bg-slate-900 lg:h-screen">
      <div ref={mapContainerRef} className="absolute inset-0 z-0 bg-slate-200" />
      <div className="pointer-events-none absolute inset-0 z-[410] bg-gradient-to-r from-slate-950/20 via-transparent to-slate-950/10" />

      <div className="absolute bottom-4 left-1/2 z-[420] hidden -translate-x-1/2 rounded-full border border-white/60 bg-white/95 px-4 py-2 text-xs font-black text-slate-700 shadow-soft backdrop-blur-xl md:flex md:items-center md:gap-3">
        <span>Estimated traffic busyness</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-teal-700" /> Normal</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-yellow-500" /> Moderate</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-orange-500" /> Busy</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-red-600" /> Critical</span>
      </div>

      <div className={`absolute left-4 top-4 z-[430] flex max-w-[calc(100%-2rem)] flex-wrap gap-2 transition-[left] duration-300 ${floatingLeftClass}`}>
        <button
          onClick={zoomIn}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/60 bg-white/95 text-lg font-black text-ink shadow-soft backdrop-blur-xl transition hover:bg-teal-50 hover:text-coast"
          aria-label="Zoom in"
        >
          +
        </button>
        <button
          onClick={zoomOut}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/60 bg-white/95 text-lg font-black text-ink shadow-soft backdrop-blur-xl transition hover:bg-teal-50 hover:text-coast"
          aria-label="Zoom out"
        >
          −
        </button>
        <button
          onClick={() => { setShowMapInfo((value) => !value); setShowCameraList(false); }}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-black shadow-soft backdrop-blur-xl transition ${showMapInfo ? "border-teal-200 bg-teal-50 text-coast" : "border-white/60 bg-white/95 text-ink hover:bg-teal-50"}`}
        >
          <CivicIcon name="map" className="h-4 w-4" /> Live Traffic Map
        </button>
        <button
          onClick={() => { setShowCameraList((value) => !value); setShowMapInfo(false); }}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-black shadow-soft backdrop-blur-xl transition ${showCameraList ? "border-teal-200 bg-teal-50 text-coast" : "border-white/60 bg-white/95 text-ink hover:bg-teal-50"}`}
        >
          <CivicIcon name="camera" className="h-4 w-4" /> Camera locations
        </button>
        <button onClick={() => setRefreshTick(Date.now())} className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/95 px-4 py-2 text-sm font-black text-ink shadow-soft backdrop-blur-xl transition hover:bg-blue-50">
          <CivicIcon name="refresh" className="h-4 w-4" /> Refresh
        </button>
      </div>

      {showMapInfo ? (
        <div className={`absolute left-4 top-[5.2rem] z-[430] w-[min(430px,calc(100%-2rem))] rounded-[2rem] border border-white/60 bg-white/95 p-5 shadow-soft backdrop-blur-xl transition-[left] duration-300 ${floatingLeftClass}`}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.26em] text-coast">Live Traffic Map</p>
              <h1 className="mt-2 text-2xl font-black leading-tight text-ink">Quy Nhơn camera monitoring</h1>
            </div>
            <button onClick={() => setShowMapInfo(false)} className="rounded-full bg-slate-100 px-3 py-1 text-sm font-black text-slate-600 hover:bg-slate-200">Close</button>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3 text-center text-base sm:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-3"><p className="text-lg font-black text-ink">{detections.length}</p><p className="text-base font-extrabold text-slate-500">Objects</p></div>
            <div className="rounded-2xl bg-slate-50 p-3"><p className="text-lg font-black text-ink">{relationships.length}</p><p className="text-base font-extrabold text-slate-500">Graph edges</p></div>
            <div className="rounded-2xl bg-slate-50 p-3"><p className="text-lg font-black" style={{ color: currentBusynessVisual.color }}>{currentBusynessVisual.label}</p><p className="text-base font-extrabold text-slate-500">Busyness</p></div>
          </div>
        </div>
      ) : null}

      {showCameraList ? (
        <div className={`absolute bottom-4 left-4 top-[5.2rem] z-[430] w-[min(430px,calc(100%-2rem))] rounded-[2rem] border border-white/60 bg-white/95 p-5 shadow-soft backdrop-blur-xl transition-[left] duration-300 ${floatingLeftClass}`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-coast">Camera locations</p>
              <h2 className="mt-2 text-xl font-black text-ink">Road camera list</h2>
              <p className="mt-1 text-sm font-semibold text-slate-500">Choose a camera or click a marker on the map.</p>
            </div>
            <button onClick={() => setShowCameraList(false)} className="rounded-full bg-slate-100 px-3 py-1 text-sm font-black text-slate-600 hover:bg-slate-200">Close</button>
          </div>
          <div className="mt-4 h-[calc(100%-7.4rem)] space-y-2 overflow-y-auto pr-1">
            {quyNhonCameras.map((camera) => {
              const selected = activeCamera.id === camera.id;
              return (
                <button
                  key={camera.id}
                  onClick={() => { setActiveCamera(camera); setCameraPanelOpen(true); }}
                  className={`w-full rounded-2xl border px-4 py-3 text-left transition ${selected ? "border-coast bg-teal-50" : "border-slate-200 bg-white hover:border-coast"}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-black text-ink">{camera.name}</p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">{camera.road}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-black ring-1 ${healthClasses(camera.health)}`}>{camera.health}</span>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-slate-500">Refresh every {camera.refreshSeconds}s · {camera.district}</p>
                </button>
              );
            })}
          </div>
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
          <button
            onClick={() => notificationsEnabled && speakAlert(alertMessage)}
            disabled={!notificationsEnabled}
            className="mt-4 rounded-full bg-red-700 px-4 py-2 text-sm font-black text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
          >
            {notificationsEnabled ? "Play voice alert" : "Notifications off"}
          </button>
        </div>
      ) : null}

      {!cameraPanelOpen ? (
        <button onClick={() => setCameraPanelOpen(true)} className="absolute right-4 top-4 z-[430] rounded-full border border-white/60 bg-white/95 px-4 py-2 text-sm font-black text-ink shadow-soft backdrop-blur-xl transition hover:bg-teal-50">
          Open camera panel
        </button>
      ) : null}

      {cameraPanelOpen ? (
        <section className={`overflow-hidden border border-white/60 bg-white/95 shadow-soft backdrop-blur-xl transition-all duration-300 ${cameraPanelExpanded ? "fixed inset-0 z-[3000] rounded-none" : "absolute bottom-4 right-4 top-4 z-[430] w-[min(470px,calc(100%-2rem))] rounded-[2rem]"}`}>
          <div className="flex h-full flex-col">
            <div className="border-b border-slate-200 px-5 py-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.24em] text-coast">Camera monitoring</p>
                  <h2 className="mt-2 text-xl font-black leading-tight text-ink">{activeCamera.name}</h2>
                  <p className="mt-1 text-xs leading-5 text-slate-500">{activeCamera.road}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-3 py-1 text-sm font-black ring-1 ${healthClasses(activeCamera.health)}`}>{activeCamera.health}</span>
                  <button onClick={() => setCameraPanelExpanded((value) => !value)} className="rounded-full bg-slate-100 px-3 py-2 text-sm font-black text-slate-600 transition hover:bg-slate-200" aria-label="Expand camera video">
                    {cameraPanelExpanded ? "Exit full screen" : "Full screen"}
                  </button>
                  <button onClick={() => setCameraPanelOpen(false)} className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-lg font-black text-slate-600 transition hover:bg-slate-200" aria-label="Close camera panel">×</button>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <div className={`overflow-hidden border border-slate-200 bg-ink ${cameraPanelExpanded ? "mx-auto w-full max-w-[1500px] rounded-2xl" : "rounded-3xl"}`}>
                <div className="relative flex justify-center bg-black">
                  <img
                    ref={imageRef}
                    src={snapshotSrc}
                    alt={`Live traffic snapshot from ${activeCamera.name}`}
                    className={`block w-full bg-black ${cameraPanelExpanded ? "max-h-[calc(100vh-13rem)] object-contain" : ""}`}
                    onLoad={() => requestAnimationFrame(() => window.setTimeout(() => void runImageDetection(imageRef.current, canvasRef.current), 180))}
                    onError={() => {
                      setCameraError("This camera snapshot could not be loaded right now. Some public traffic feeds may timeout temporarily.");
                      setDetections([]);
                      setRelationships([]);
                    }}
                  />
                  <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
                  <div className="absolute right-3 top-3 rounded-full bg-red-600 px-3 py-1 text-sm font-black text-white shadow-lg">LIVE</div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button onClick={() => setCameraPanelExpanded((value) => !value)} className="rounded-full bg-ink px-4 py-2 text-sm font-black text-white transition hover:bg-slate-800">
                  {cameraPanelExpanded ? "Exit full screen" : "Full screen video"}
                </button>
                <button onClick={() => setRefreshTick(Date.now())} className="rounded-full bg-coast px-4 py-2 text-sm font-black text-white transition hover:bg-teal-700">Refresh now</button>
                <label className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700">
                  <input type="checkbox" checked={showOverlay} onChange={(event) => setShowOverlay(event.target.checked)} className="h-4 w-4 accent-teal-700" /> Show AI boxes
                </label>
              </div>

              <div className="mt-4 rounded-2xl border border-slate-200 p-4">
                <label htmlFor="snapshot-confidence-full" className="text-base font-black text-ink">Detection confidence filter: {(minScore * 100).toFixed(0)}%</label>
                <input id="snapshot-confidence-full" type="range" min="0.2" max="0.85" step="0.05" value={minScore} onChange={(event) => setMinScore(Number(event.target.value))} className="mt-3 w-full accent-teal-700" />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-base leading-7">
                <div className="rounded-2xl bg-slate-50 p-3 text-base leading-7"><span className="font-black text-ink">Model:</span> {modelStatus === "ready" ? "Ready" : modelStatus === "loading" ? "Loading" : "Error"}</div>
                <div className="rounded-2xl bg-slate-50 p-3 text-base leading-7"><span className="font-black text-ink">Updated:</span> {lastUpdated || "waiting"}</div>
                <div className="rounded-2xl bg-slate-50 p-3 text-base leading-7"><span className="font-black text-ink">Objects:</span> {detections.length}</div>
                <div className="rounded-2xl bg-slate-50 p-3 text-base leading-7"><span className="font-black text-ink">Stable busyness:</span> <span style={{ color: currentBusynessVisual.color }}>{currentBusynessVisual.label}</span></div>
                <div className="rounded-2xl bg-slate-50 p-3 text-base leading-7"><span className="font-black text-ink">Confidence:</span> {averageConfidence}%</div>
              </div>

              {modelError ? <p className="mt-4 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700">{modelError}</p> : null}
              {cameraError ? <p className="mt-4 rounded-2xl bg-orange-50 p-4 text-sm font-semibold text-orange-800">{cameraError}</p> : null}

              <div className="mt-5 overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-blue-50 p-4 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-white shadow-soft"><CivicIcon name="ai" className="h-5 w-5" /></div>
                    <div>
                      <p className="text-base font-black text-ink">Hybrid AI pipeline status</p>
                      <p className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-500">edge detection → graph reasoning → review</p>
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
                  <p className="flex items-start gap-2"><CivicIcon name="camera" className="mt-1 h-4 w-4 text-lagoon" /> <span><span className="font-black text-ink">Camera ID:</span> {activeCamera.id}</span></p>
                  <p className="flex items-start gap-2"><CivicIcon name="location" className="mt-1 h-4 w-4 text-lagoon" /> <span><span className="font-black text-ink">Location:</span> {activeCamera.name}</span></p>
                  <p className="flex items-start gap-2"><CivicIcon name="decision" className="mt-1 h-4 w-4 text-lagoon" /> <span><span className="font-black text-ink">AI decision:</span> <span className={shouldTriggerVlm ? "font-black text-orange-700" : "font-black text-coast"}>{shouldTriggerVlm ? "Complex scene. Send evidence to human review." : "Normal monitoring. Lightweight detector is enough."}</span></span></p>
                  <p className="flex items-start gap-2"><CivicIcon name="evidence" className="mt-1 h-4 w-4 text-lagoon" /> <span><span className="font-black text-ink">Saved evidence:</span> frame, timestamp, object labels, bounding boxes, confidence scores, and relationship graph.</span></p>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
