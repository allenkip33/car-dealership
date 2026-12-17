"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

// Set brighter than white below, so green starts low: otherwise the glow turns lemon.
const GOLD = new THREE.Color().setRGB(1, 0.27, 0.025);

/** Warm studio lights and the glowing ring. Everything follows one dimmer, `power`. */
export function ShowroomLights({ power }: { power: { value: number } }) {
  const key = useRef<THREE.SpotLight>(null);
  const back = useRef<THREE.SpotLight>(null);
  const ring = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ scene }) => {
    scene.environmentIntensity = 0.04 + power.value * 0.95;
    if (key.current) key.current.intensity = power.value * 150;
    if (back.current) back.current.intensity = power.value * 110;
    ring.current?.color.copy(GOLD).multiplyScalar(0.12 + power.value * 2.1);
  });

  return (
    <>
      <directionalLight position={[3, 2.5, 8]} intensity={0.9} color="#fff4e2" />
      <spotLight ref={key} position={[4, 7, 5]} angle={0.5} penumbra={1} color="#fff0d6" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
      <spotLight ref={back} position={[-6, 5, -5]} angle={0.6} penumbra={1} color="#ffb84a" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#1b0f08"]} />
        <Lightformer intensity={5} color="#fff8ec" position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[9, 1.6, 1]} />
        <Lightformer intensity={2.6} color="#ffd27a" position={[0, 2, 7]} scale={[11, 0.7, 1]} />
        <Lightformer intensity={2.6} color="#ffd27a" position={[0, 2, -7]} rotation-y={Math.PI} scale={[11, 0.7, 1]} />
        <Lightformer intensity={1.8} color="#ffe9bf" position={[8, 2, 0]} rotation-y={-Math.PI / 2} scale={[6, 1.5, 1]} />
        <Lightformer intensity={1.8} color="#ffbf52" position={[-8, 2, 0]} rotation-y={Math.PI / 2} scale={[6, 1.5, 1]} />
      </Environment>
      <mesh rotation-x={-Math.PI / 2} position-y={0.012}>
        <torusGeometry args={[3.05, 0.022, 12, 160]} />
        <meshBasicMaterial ref={ring} toneMapped={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[3.05, 96]} />
        <meshStandardMaterial color="#3d2010" metalness={0.4} roughness={0.45} envMapIntensity={0.5} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.01} receiveShadow>
        <circleGeometry args={[30, 64]} />
        <meshStandardMaterial color="#3a1705" roughness={0.95} envMapIntensity={0.15} />
      </mesh>
    </>
  );
}
