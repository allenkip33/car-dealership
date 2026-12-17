"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { Suspense, useEffect, useRef, useState } from "react";
import { Fog, type Group, type PerspectiveCamera } from "three";
import { lightsOn, reducedMotion } from "@/animations/carReveal";
import { turnWithScroll } from "@/animations/scrollEffects";
import { CameraControls } from "./CameraControls";
import { CarModel, type CarLook } from "./CarModel";
import { ShowroomLights } from "./ShowroomLights";

export interface CarSceneProps extends CarLook {
  /** "walkaround" can be dragged. "hero" turns slowly and with the page scroll. */
  mode: "hero" | "walkaround";
}

function Turntable({ turn, spin, children }: { turn: { value: number }; spin: boolean; children: React.ReactNode }) {
  const group = useRef<Group>(null);
  const drift = useRef(0);
  useFrame((_, delta) => {
    if (spin) drift.current += Math.min(delta, 0.1) * 0.09;
    if (group.current) group.current.rotation.y = -0.15 + drift.current + turn.value * 1.6;
  });
  return <group ref={group}>{children}</group>;
}

/** Steps back on narrow screens so the whole car stays in view, and makes room for the hero text. */
function Framing({ hero }: { hero: boolean }) {
  const { camera, size, scene } = useThree();
  useEffect(() => {
    const cam = camera as PerspectiveCamera;
    const aspect = size.width / size.height;
    const distance = Math.max(hero ? 11.4 : 9, 13.4 / aspect);
    cam.position.set(0.52 * distance, 0.2 * distance, 0.82 * distance);
    cam.lookAt(0, 0.65, 0);
    // The fog starts behind the car wherever the camera stands.
    scene.fog = new Fog("#1a0f08", distance + 2, distance + 11);
    if (hero) {
      const wide = aspect > 1.1;
      cam.setViewOffset(size.width, size.height, wide ? -size.width * 0.2 : 0, size.height * (wide ? 0.02 : -0.2), size.width, size.height);
    } else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }, [camera, scene, size, hero]);
  return null;
}

export default function CarScene({ mode, ...look }: CarSceneProps) {
  const holder = useRef<HTMLDivElement>(null);
  const [power] = useState(() => ({ value: 0 }));
  const [turn] = useState(() => ({ value: 0 }));
  const [spin] = useState(() => mode === "hero" && !reducedMotion());
  const [visible, setVisible] = useState(true);
  const hero = mode === "hero";

  useEffect(() => lightsOn(power), [power]);
  useEffect(() => (hero && holder.current ? turnWithScroll(holder.current, turn) : undefined), [hero, turn]);
  useEffect(() => {
    // Stop drawing when the car is off screen, to save battery.
    const watcher = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (holder.current) watcher.observe(holder.current);
    return () => watcher.disconnect();
  }, []);

  return (
    <div ref={holder} className={hero ? "pointer-events-none size-full" : "size-full cursor-grab active:cursor-grabbing"}>
      <Canvas shadows dpr={[1, 1.75]} camera={{ fov: 28, near: 0.5, far: 60 }} frameloop={visible ? "always" : "never"}>
        <color attach="background" args={["#1a0f08"]} />
        <Framing hero={hero} />
        <ShowroomLights power={power} />
        <Turntable turn={turn} spin={spin}>
          <Suspense fallback={null}>
            <CarModel {...look} />
          </Suspense>
        </Turntable>
        {!hero && <CameraControls />}
        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur luminanceThreshold={1} intensity={0.75} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
