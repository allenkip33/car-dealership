"use client";

import { useProgress } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { Suspense, useEffect } from "react";
import { Fog, type PerspectiveCamera } from "three";
import { CameraControls } from "./CameraControls";
import { CarModel } from "./CarModel";
import { ShowroomLights } from "./ShowroomLights";

export interface CarSceneProps {
  modelUrl: string;
  listedColor: string;
  paint?: string;
}

/** Steps back on narrow screens so the whole car stays in view. */
function Framing() {
  const { camera, size, scene } = useThree();
  useEffect(() => {
    const cam = camera as PerspectiveCamera;
    const distance = Math.max(9, 13.4 / (size.width / size.height));
    cam.position.set(0.52 * distance, 0.2 * distance, 0.82 * distance);
    cam.lookAt(0, 0.65, 0);
    // The fog starts behind the car wherever the camera stands.
    scene.fog = new Fog("#100905", distance + 1, distance + 10);
    cam.updateProjectionMatrix();
  }, [camera, scene, size]);
  return null;
}

/** Shown over the scene while a 3D file downloads. Large car files can take a while on a phone. */
function Loading() {
  const { active, progress } = useProgress();
  if (!active) return null;
  return (
    <p role="status" className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto w-fit rounded-full bg-night/85 px-5 py-2 text-pale">
      Loading 3D car: {Math.round(progress)}%
    </p>
  );
}

/** The car stands still. It only turns when someone drags it. Nothing is drawn until then. */
export default function CarScene({ modelUrl, listedColor, paint }: CarSceneProps) {
  return (
    <div className="relative size-full cursor-grab active:cursor-grabbing">
      <Loading />
      <Canvas shadows dpr={[1, 1.75]} camera={{ fov: 28, near: 0.5, far: 60 }} frameloop="demand">
        <color attach="background" args={["#100905"]} />
        <Framing />
        <ShowroomLights />
        <Suspense fallback={null}>
          <CarModel url={modelUrl} listedColor={listedColor} paint={paint} />
        </Suspense>
        <CameraControls />
        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur luminanceThreshold={1} intensity={0.75} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
