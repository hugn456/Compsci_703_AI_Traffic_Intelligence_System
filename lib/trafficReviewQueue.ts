import type { TrafficEvent } from "@/data/mockTrafficEvents";

export const OFFICER_REVIEW_QUEUE_KEY = "traffic-officer-review-cases";
export const OFFICER_REVIEW_QUEUE_VERSION_KEY = "traffic-officer-review-cases-version";
export const CURRENT_OFFICER_REVIEW_QUEUE_VERSION = "live-captured-cases-only-v2";
const LEGACY_STATIC_CASE_IDS = new Set(["EVR-001", "EVR-002", "EVR-003"]);
const MAX_STORED_CASES = 30;
const DUPLICATE_WINDOW_MS = 45_000;

function safeParseCases(raw: string | null): TrafficEvent[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as TrafficEvent[];
    return Array.isArray(parsed)
      ? parsed.filter((item) => item && item.id && item.reviewStatus && !LEGACY_STATIC_CASE_IDS.has(item.id))
      : [];
  } catch {
    return [];
  }
}

export function readOfficerReviewCases() {
  if (typeof window === "undefined") return [];
  return safeParseCases(window.localStorage.getItem(OFFICER_REVIEW_QUEUE_KEY));
}

export function saveOfficerReviewCase(event: TrafficEvent) {
  if (typeof window === "undefined") return false;

  const existing = readOfficerReviewCases();
  const now = event.createdAt ? new Date(event.createdAt).getTime() : Date.now();
  const duplicateIndex = existing.findIndex((item) => {
    const itemTime = item.createdAt ? new Date(item.createdAt).getTime() : 0;
    const sameSource = item.sourceId && event.sourceId && item.sourceId === event.sourceId;
    const sameType = item.eventType === event.eventType;
    const closeInTime = Math.abs(now - itemTime) <= DUPLICATE_WINDOW_MS;
    return sameSource && sameType && closeInTime;
  });

  const nextCases = [...existing];
  if (duplicateIndex >= 0) {
    nextCases[duplicateIndex] = { ...nextCases[duplicateIndex], ...event };
  } else {
    nextCases.unshift(event);
  }

  try {
    window.localStorage.setItem(OFFICER_REVIEW_QUEUE_KEY, JSON.stringify(nextCases.slice(0, MAX_STORED_CASES)));
  } catch {
    const lightweightCases = nextCases
      .slice(0, 12)
      .map((item, index) => (index === 0 ? item : { ...item, evidenceImageUrl: undefined }));
    window.localStorage.setItem(OFFICER_REVIEW_QUEUE_KEY, JSON.stringify(lightweightCases));
  }

  window.dispatchEvent(new CustomEvent("traffic-review-queue-change"));
  return true;
}


export function migrateOfficerReviewQueue() {
  if (typeof window === "undefined") return;

  const currentVersion = window.localStorage.getItem(OFFICER_REVIEW_QUEUE_VERSION_KEY);
  if (currentVersion !== CURRENT_OFFICER_REVIEW_QUEUE_VERSION) {
    window.localStorage.removeItem(OFFICER_REVIEW_QUEUE_KEY);
    window.localStorage.setItem(OFFICER_REVIEW_QUEUE_VERSION_KEY, CURRENT_OFFICER_REVIEW_QUEUE_VERSION);
    window.dispatchEvent(new CustomEvent("traffic-review-queue-change"));
  }
}

export function clearOfficerReviewCases() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(OFFICER_REVIEW_QUEUE_KEY);
  window.dispatchEvent(new CustomEvent("traffic-review-queue-change"));
}
