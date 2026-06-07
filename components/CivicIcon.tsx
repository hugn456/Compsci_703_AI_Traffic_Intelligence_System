import type { SVGProps } from "react";

export type CivicIconName =
    | "map"
    | "video"
    | "review"
    | "ai"
    | "advanced"
    | "problem"
    | "pilot"
    | "settings"
    | "online"
    | "camera"
    | "refresh"
    | "object"
    | "graph"
    | "reasoning"
    | "officer"
    | "record"
    | "location"
    | "decision"
    | "evidence"
    | "photo"
    | "simulation"
    | "megaphone"
    | "weather"
    | "scale"
    | "chart"
    | "trafficLight"
    | "phone"
    | "roadwork";

type CivicIconProps = SVGProps<SVGSVGElement> & {
  name: CivicIconName;
};

const paths: Record<CivicIconProps["name"], JSX.Element> = {
  map: <><path d="M9 18.5 4 20V6l5-1.5L15 6l5-1.5v14L15 20l-6-1.5Z"/><path d="M9 4.5v14M15 6v14"/></>,
  video: <><rect x="4" y="6" width="12" height="12" rx="2"/><path d="m16 10 4-2v8l-4-2"/></>,
  review: <><path d="M8 7h8M8 11h8M8 15h5"/><rect x="5" y="4" width="14" height="16" rx="2"/></>,
  ai: <><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/><circle cx="12" cy="12" r="4"/></>,
  advanced: <><path d="M12 3l2.4 5 5.6.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.6-.8L12 3Z"/></>,
  problem: <><path d="M12 8v5M12 17h.01"/><path d="M10.3 4.2 2.9 17a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z"/></>,
  pilot: <><path d="M4 19V5M4 19h16"/><path d="M8 15v-4M12 15V8M16 15v-7"/></>,
  settings: <><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="M12 2v3M12 19v3M4.9 4.9 7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/></>,
  online: <><circle cx="12" cy="12" r="8"/><path d="M8.5 12.5 11 15l4.5-5"/></>,
  camera: <><path d="M4 8h4l1.5-2h5L16 8h4v10H4V8Z"/><circle cx="12" cy="13" r="3"/></>,
  refresh: <><path d="M20 6v5h-5"/><path d="M4 18v-5h5"/><path d="M18 11a6 6 0 0 0-10.5-4M6 13a6 6 0 0 0 10.5 4"/></>,
  object: <><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 9h3M8 13h8M8 17h5"/></>,
  graph: <><circle cx="6" cy="7" r="2"/><circle cx="18" cy="7" r="2"/><circle cx="12" cy="17" r="2"/><path d="M8 8l3 7M16 8l-3 7M8 7h8"/></>,
  reasoning: <><path d="M10 18h4M9 22h6"/><path d="M8 14a6 6 0 1 1 8 0c-1 1-1.5 2-1.5 3h-5c0-1-.5-2-1.5-3Z"/></>,
  officer: <><path d="M12 3 5 6v5c0 4 3 7 7 9 4-2 7-5 7-9V6l-7-3Z"/><path d="M9 11h6M10 15h4"/></>,
  record: <><path d="M8 4h8l3 3v13H5V4h3Z"/><path d="M15 4v4h4M8 12h8M8 16h6"/></>,
  location: <><path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></>,
  decision: <><path d="m4 12 5 5L20 6"/></>,
  evidence: <><path d="M4 5h16v14H4z"/><path d="m7 15 3-3 2 2 3-4 2 5"/></>,
  photo: <><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8" cy="10" r="2"/><path d="m4 17 5-5 4 4 2-2 5 5"/></>,
  simulation: <><path d="M10 2v6l-5 9a3 3 0 0 0 2.6 4.5h8.8A3 3 0 0 0 19 17l-5-9V2"/><path d="M8 2h8M8 15h8"/></>,
  megaphone: <><path d="M4 13h3l10 4V7L7 11H4v2Z"/><path d="M7 13v5"/><path d="M19 9c1 1 1 5 0 6"/></>,
  weather: <><path d="M17 18H8a4 4 0 1 1 1.4-7.7A5 5 0 0 1 19 12a3 3 0 0 1-2 6Z"/><path d="M8 20v1M12 20v1M16 20v1"/></>,
  scale: <><path d="M12 3v18M5 6h14M7 6l-4 7h8L7 6ZM17 6l-4 7h8l-4-7Z"/></>,
  chart: <><path d="M4 19V5M4 19h16"/><path d="M7 15l4-4 3 3 5-7"/></>,
  trafficLight: <><rect x="9" y="3" width="6" height="18" rx="3"/><circle cx="12" cy="8" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="16" r="1"/></>,
  phone: <><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/></>,
  roadwork: <><path d="M4 20h16M7 20l3-14h4l3 14"/><path d="M9 10h6M8 15h8"/></>,
};

export default function CivicIcon({ name, className = "h-5 w-5", ...props }: CivicIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
