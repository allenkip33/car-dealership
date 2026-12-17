import { bodyOutline, cabinOutline, SHAPES } from "@/lib/carShapes";
import type { BodyType } from "@/types/car";

const path = (points: [number, number][]) =>
  `M${points.map(([x, y]) => `${x.toFixed(3)} ${(-y).toFixed(3)}`).join("L")}Z`;

/** Side view of a body shape in the car's paint colour. Every type uses one scale, so a pickup looks longer than a hatchback. */
export function CarSilhouette({ body, color, className }: { body: BodyType; color: string; className?: string }) {
  const { axles, wheel, pillar, cabin, lamps, sill } = SHAPES[body];
  const roof = cabin[1][1];
  const belt = cabin[0][1];
  return (
    <svg viewBox="-2.8 -1.95 5.6 2" className={className} aria-hidden="true">
      <path d={path(cabinOutline(body))} fill="#2a2019" stroke={color} strokeWidth="0.07" strokeLinejoin="round" />
      <path d={`M${pillar} ${-belt}V${-(roof + 0.02)}`} stroke={color} strokeWidth="0.08" />
      {axles.map((x) => <rect key={x} x={x - wheel - 0.07} y={-wheel * 2 - 0.07} width={wheel * 2 + 0.14} height={wheel * 2 + 0.07 - sill} fill="#17110d" />)}
      <path d={path(bodyOutline(body))} fill={color} />
      <path d={`M${axles[0] + 0.6} ${-belt + 0.2}H${axles[1] - 0.35}`} stroke="#000" strokeOpacity="0.22" strokeWidth="0.025" />
      <path d={`M${pillar} ${-belt + 0.03}V-0.36`} stroke="#000" strokeOpacity="0.28" strokeWidth="0.018" />
      <rect x={lamps.head[0] - 0.2} y={-lamps.head[1] - 0.05} width="0.26" height="0.09" rx="0.04" fill="#ffe7a8" />
      <rect x={lamps.tail[0] - 0.02} y={-lamps.tail[1] - 0.06} width="0.16" height="0.12" rx="0.04" fill="#9c2414" />
      {axles.map((x) => (
        <g key={x} transform={`translate(${x} ${-wheel})`}>
          <circle r={wheel} fill="#17110d" />
          <circle r={wheel * 0.66} fill="#b9ad98" />
          <circle r={wheel * 0.5} fill="#4b4239" />
          <circle r={wheel * 0.14} fill="#b9ad98" />
        </g>
      ))}
    </svg>
  );
}
