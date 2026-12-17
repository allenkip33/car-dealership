import type { BodyType } from "../types/car.ts";

/** x runs from tail to nose, y is height, both in metres. The third number rounds the corner. */
type Corner = [x: number, y: number, round: number];
export type Point = [x: number, y: number];

interface ShapeSpec {
  width: number;
  wheel: number;
  axles: [rear: number, front: number];
  sill: number;
  /** Tail, over the bonnet, down to the nose. */
  body: Corner[];
  /** Windows and roof, from the back to the windscreen base. */
  cabin: Corner[];
  pillar: number;
  lamps: { head: Point; tail: Point };
}

export const SHAPES: Record<BodyType, ShapeSpec> = {
  sedan: {
    width: 1.84, wheel: 0.34, axles: [-1.4, 1.43], sill: 0.24,
    body: [[-2.3, 0.24, 0.08], [-2.4, 0.6, 0.15], [-2.3, 1.02, 0.12], [-1.5, 1.04, 0.3], [0.9, 0.97, 0.5], [2.08, 0.82, 0.3], [2.4, 0.58, 0.14], [2.32, 0.24, 0.08]],
    cabin: [[-1.95, 0.98, 0.05], [-1.0, 1.42, 0.4], [0.15, 1.45, 0.45], [1.15, 0.93, 0.05]],
    pillar: -0.25, lamps: { head: [2.2, 0.68], tail: [-2.33, 0.84] },
  },
  suv: {
    width: 1.92, wheel: 0.39, axles: [-1.36, 1.4], sill: 0.32,
    body: [[-2.2, 0.32, 0.08], [-2.3, 0.75, 0.15], [-2.22, 1.16, 0.1], [0.9, 1.13, 0.5], [2.0, 1.03, 0.25], [2.3, 0.78, 0.14], [2.24, 0.32, 0.08]],
    cabin: [[-2.2, 1.1, 0.05], [-1.92, 1.66, 0.22], [0.1, 1.72, 0.45], [1.12, 1.08, 0.05]],
    pillar: -0.3, lamps: { head: [2.14, 0.88], tail: [-2.23, 1.0] },
  },
  hatchback: {
    width: 1.8, wheel: 0.33, axles: [-1.25, 1.33], sill: 0.24,
    body: [[-1.98, 0.24, 0.08], [-2.08, 0.6, 0.14], [-2.0, 1.04, 0.1], [0.85, 1.0, 0.5], [1.85, 0.84, 0.28], [2.14, 0.6, 0.14], [2.08, 0.24, 0.08]],
    cabin: [[-1.98, 0.98, 0.05], [-1.6, 1.43, 0.24], [0.1, 1.5, 0.45], [1.15, 0.94, 0.05]],
    pillar: -0.3, lamps: { head: [1.96, 0.71], tail: [-2.0, 0.9] },
  },
  coupe: {
    width: 1.88, wheel: 0.35, axles: [-1.36, 1.45], sill: 0.2,
    body: [[-2.26, 0.2, 0.08], [-2.36, 0.58, 0.14], [-2.28, 0.98, 0.1], [-1.5, 0.97, 0.3], [0.8, 0.89, 0.5], [2.04, 0.72, 0.35], [2.38, 0.5, 0.12], [2.3, 0.2, 0.08]],
    cabin: [[-2.0, 0.92, 0.05], [-0.8, 1.29, 0.5], [0.05, 1.3, 0.45], [1.1, 0.85, 0.05]],
    pillar: -0.6, lamps: { head: [2.16, 0.6], tail: [-2.29, 0.82] },
  },
  pickup: {
    width: 1.94, wheel: 0.41, axles: [-1.62, 1.62], sill: 0.38,
    body: [[-2.64, 0.4, 0.06], [-2.68, 0.75, 0.06], [-2.64, 1.2, 0.05], [1.1, 1.18, 0.4], [2.25, 1.08, 0.22], [2.5, 0.82, 0.12], [2.45, 0.38, 0.08]],
    cabin: [[-0.95, 1.14, 0.05], [-0.8, 1.78, 0.16], [0.35, 1.82, 0.35], [1.3, 1.13, 0.05]],
    pillar: 0.05, lamps: { head: [2.35, 0.93], tail: [-2.63, 1.0] },
  },
};

/** Replaces each corner with a short curve. */
function soften(corners: Corner[]): Point[] {
  return corners.flatMap(([x, y, round], i) => {
    const before = corners[(i + corners.length - 1) % corners.length];
    const after = corners[(i + 1) % corners.length];
    const toward = ([tx, ty]: Corner): Point => {
      const length = Math.hypot(tx - x, ty - y);
      const t = Math.min(round, length / 2) / length;
      return [x + (tx - x) * t, y + (ty - y) * t];
    };
    const [a, b] = [toward(before), toward(after)];
    return Array.from({ length: 9 }, (_, s): Point => {
      const t = s / 8;
      return [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * [x, y][k] + t * t * b[k]) as Point;
    });
  });
}

/** Body outline with the wheel arches cut out. */
export function bodyOutline(type: BodyType): Point[] {
  const { body, axles, wheel, sill } = SHAPES[type];
  const arch = wheel + 0.06;
  const start = Math.asin((sill - wheel) / arch);
  const arches = [axles[1], axles[0]].flatMap((x) =>
    Array.from({ length: 21 }, (_, i): Point => {
      const angle = start + ((Math.PI - 2 * start) * i) / 20;
      return [x + arch * Math.cos(angle), wheel + arch * Math.sin(angle)];
    }),
  );
  return [...soften(body), ...arches];
}

export const cabinOutline = (type: BodyType): Point[] => soften(SHAPES[type].cabin);
