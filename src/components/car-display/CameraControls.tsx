"use client";

import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";

/** Drag to walk around the car. It stops when you let go. Vertical swipes still scroll the page on phones. */
export function CameraControls() {
  const canvas = useThree((s) => s.gl.domElement);
  useEffect(() => {
    canvas.style.touchAction = "pan-y";
  }, [canvas]);
  return (
    <OrbitControls makeDefault enableDamping={false} target={[0, 0.65, 0]} enableZoom={false} enablePan={false} minPolarAngle={0.75} maxPolarAngle={1.52} />
  );
}
