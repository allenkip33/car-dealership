"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { bodyOutline, cabinOutline, SHAPES, type Point } from "@/lib/carShapes";
import type { BodyType } from "@/types/car";

export interface CarLook {
  body: BodyType;
  paint: string;
  wheels: string;
  interior: string;
  modelUrl?: string | null;
}

export function CarModel(look: CarLook) {
  return look.modelUrl ? <FileCar url={look.modelUrl} /> : <DrawnCar {...look} />;
}

/** Your own .glb file, scaled to 4.6 m long and stood on the floor. */
function FileCar({ url }: { url: string }) {
  const { scene } = useGLTF(url, false);
  const fitted = useMemo(() => {
    const car = scene.clone();
    const size = new THREE.Box3().setFromObject(car).getSize(new THREE.Vector3());
    if (size.z > size.x) car.rotation.y = Math.PI / 2;
    car.scale.multiplyScalar(4.6 / Math.max(size.x, size.z));
    const box = new THREE.Box3().setFromObject(car);
    const middle = box.getCenter(new THREE.Vector3());
    car.position.sub(new THREE.Vector3(middle.x, box.min.y, middle.z));
    return car;
  }, [scene]);
  return <primitive object={fitted} />;
}

const toShape = (points: Point[]) => new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));

function extrude(points: Point[], depth: number, bevel: number) {
  const geometry = new THREE.ExtrudeGeometry(toShape(points), {
    depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 5, steps: 1,
  });
  return geometry.translate(0, 0, -depth / 2 + bevel);
}

/** Moves every point sideways by a rule: how the flat outline becomes a car shape. */
function narrow(geometry: THREE.BufferGeometry, rule: (x: number, y: number) => number) {
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * rule(p.getX(i), p.getY(i)));
  return toCreasedNormals(geometry, 0.55);
}

/** A strip that follows a line, used for the roof and window frames. */
function strip(line: Point[], up: number, down: number): Point[] {
  const shifted = (amount: number) =>
    line.map(([x, y], i): Point => {
      const [ax, ay] = line[Math.max(i - 1, 0)];
      const [bx, by] = line[Math.min(i + 1, line.length - 1)];
      const length = Math.hypot(bx - ax, by - ay) || 1;
      return [x - ((by - ay) / length) * amount, y + ((bx - ax) / length) * amount];
    });
  return [...shifted(up), ...shifted(-down).reverse()];
}

function DrawnCar({ body, paint, wheels, interior }: CarLook) {
  const spec = SHAPES[body];
  const { width, cabin, axles, wheel, lamps, pillar, sill } = spec;
  const belt = cabin[0][1];
  const roof = Math.max(cabin[1][1], cabin[2][1]);
  const nose = Math.max(...spec.body.map(([x]) => x));
  const cabinWidth = width * 0.93;

  const parts = useMemo(() => {
    const plan = (x: number) => 1 - 0.16 * Math.abs(x / nose) ** 5;
    const lean = (x: number, y: number) => 1 - 0.24 * Math.max(0, (y - belt) / (roof - belt));
    const glassLine = cabinOutline(body);
    const roofLine = glassLine.filter(([, y]) => y > roof - 0.13);
    const frame = extrude(strip(glassLine, 0.02, 0.05), 0.05, 0.012);
    const side = (z: number) => narrow(frame.clone().translate(0, 0, z * (cabinWidth / 2 - 0.018)), lean);
    const middle: Point[] = [[pillar - 0.05, belt - 0.05], [pillar - 0.04, roof - 0.03], [pillar + 0.04, roof - 0.03], [pillar + 0.05, belt - 0.05]];
    const post = extrude(middle, 0.03, 0);
    return {
      shell: narrow(extrude(bodyOutline(body), width, 0.09), plan),
      glass: narrow(extrude(glassLine, cabinWidth, 0.03), lean),
      roof: narrow(extrude(strip(roofLine, 0.025, 0.03), cabinWidth, 0.02), lean),
      frames: [side(1), side(-1)],
      posts: [1, -1].map((z) => narrow(post.clone().translate(0, 0, z * (cabinWidth / 2)), lean)),
    };
  }, [body, belt, roof, nose, width, cabinWidth, pillar]);

  useEffect(() => () => {
    for (const g of [parts.shell, parts.glass, parts.roof, ...parts.frames, ...parts.posts]) g.dispose();
  }, [parts]);

  // One paint for every panel; a new colour washes over the car instead of jumping.
  const paintRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const paintMaterial = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: paint, metalness: 0.45, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06 }),
    [], // eslint-disable-line react-hooks/exhaustive-deps -- later colours are blended in below
  );
  paintRef.current = paintMaterial;
  const target = useMemo(() => new THREE.Color(paint), [paint]);
  useFrame((_, delta) => paintRef.current?.color.lerp(target, 1 - Math.exp(-6 * delta)));

  const handleY = belt - 0.16;
  return (
    <group>
      <mesh geometry={parts.shell} material={paintMaterial} castShadow />
      <mesh geometry={parts.roof} material={paintMaterial} castShadow />
      {[...parts.frames, ...parts.posts].map((g, i) => <mesh key={i} geometry={g} material={paintMaterial} />)}
      <mesh geometry={parts.glass} renderOrder={2}>
        <meshPhysicalMaterial color="#1a130e" metalness={0.2} roughness={0.04} transparent opacity={0.62} depthWrite={false} />
      </mesh>

      {/* Seats and dashboard */}
      {[pillar + 0.28, ...(body === "coupe" ? [] : [pillar - 0.55])].flatMap((x) =>
        [-0.36, 0.36].map((z) => (
          <group key={`${x}${z}`} position={[x, belt, z]} scale-y={(roof - belt) / 0.56}>
            <mesh position={[-0.12, 0.08, 0]} rotation-z={0.16}><boxGeometry args={[0.13, 0.5, 0.46]} /><meshStandardMaterial color={interior} roughness={0.6} /></mesh>
            <mesh position={[-0.17, 0.37, 0]}><boxGeometry args={[0.09, 0.14, 0.24]} /><meshStandardMaterial color={interior} roughness={0.6} /></mesh>
          </group>
        )),
      )}

      {/* Dark underside, so the wheel arches look deep */}
      <mesh position={[(axles[0] + axles[1]) / 2, sill + 0.2, 0]}>
        <boxGeometry args={[axles[1] - axles[0] + wheel * 2.3, 0.4, width * 0.62]} />
        <meshStandardMaterial color="#0d0907" roughness={1} />
      </mesh>

      {[1, -1].map((z) => (
        <group key={z} scale-z={z}>
          <mesh position={[pillar, (belt + sill) / 2 + 0.02, width / 2 - 0.004]}><boxGeometry args={[0.012, belt - sill - 0.2, 0.01]} /><meshBasicMaterial color="#0d0907" /></mesh>
          {[pillar + 0.14, ...(body === "coupe" ? [] : [pillar - 0.72])].map((x) => (
            <mesh key={x} position={[x, handleY, width / 2]}><boxGeometry args={[0.17, 0.028, 0.03]} /><meshStandardMaterial color="#d8bd7a" metalness={0.9} roughness={0.25} /></mesh>
          ))}
          <mesh position={[cabin[3][0] - 0.32, belt + 0.09, width / 2 + 0.05]} scale={[0.075, 0.065, 0.12]} material={paintMaterial}><sphereGeometry args={[1, 24, 16]} /></mesh>
          <mesh position={[lamps.head[0] - 0.02, lamps.head[1], width * 0.335]} rotation-y={0.42}><boxGeometry args={[0.2, 0.075, 0.36]} /><meshStandardMaterial color="#fff3cf" emissive="#ffdf94" emissiveIntensity={2.6} /></mesh>
          <mesh position={[lamps.tail[0] + 0.055, lamps.tail[1], width * 0.32]} rotation-y={-0.2}><boxGeometry args={[0.12, 0.09, 0.4]} /><meshStandardMaterial color="#8c1a10" emissive="#e0301a" emissiveIntensity={1.4} /></mesh>
        </group>
      ))}
      <mesh position={[nose - 0.055, sill + 0.17, 0]}><boxGeometry args={[0.1, 0.17, width * 0.5]} /><meshStandardMaterial color="#0d0907" roughness={0.5} /></mesh>

      {axles.flatMap((x) => [1, -1].map((z) => <Wheel key={`${x}${z}`} x={x} z={z * (width / 2 - 0.13)} side={z} radius={wheel} style={wheels} />))}
    </group>
  );
}

const RIMS: Record<string, { spokes: number; color: string; thick: number }> = {
  original: { spokes: 6, color: "#a9a297", thick: 0.085 },
  multi: { spokes: 10, color: "#dcd8cf", thick: 0.045 },
  gold: { spokes: 5, color: "#d9a93b", thick: 0.1 },
};

function Wheel({ x, z, side, radius, style }: { x: number; z: number; side: number; radius: number; style: string }) {
  const { spokes, color, thick } = RIMS[style] ?? RIMS.original;
  const rim = radius * 0.7;
  const metal = <meshStandardMaterial color={color} metalness={0.55} roughness={0.3} />;
  return (
    <group position={[x, radius, z]} scale-z={side}>
      <mesh rotation-x={Math.PI / 2} castShadow><cylinderGeometry args={[radius, radius, 0.23, 48]} /><meshStandardMaterial color="#15110e" roughness={0.85} /></mesh>
      <mesh position-z={0.112} ><circleGeometry args={[rim, 40]} /><meshStandardMaterial color="#1c1612" roughness={0.6} /></mesh>
      <mesh position-z={0.116}><torusGeometry args={[rim, 0.02, 10, 48]} />{metal}</mesh>
      {Array.from({ length: spokes }, (_, i) => (
        <group key={i} rotation-z={(i / spokes) * Math.PI * 2}>
          <mesh position={[0, rim / 2, 0.122]}><boxGeometry args={[thick, rim, 0.03]} />{metal}</mesh>
        </group>
      ))}
      <mesh position-z={0.13} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.055, 0.06, 0.04, 24]} />{metal}</mesh>
    </group>
  );
}
