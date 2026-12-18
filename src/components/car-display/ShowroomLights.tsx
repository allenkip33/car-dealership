"use client";

import { Environment, Lightformer, MeshReflectorMaterial } from "@react-three/drei";

// Set brighter than white so the ring glows; green starts low so it stays gold, not lemon.
const GOLD: [number, number, number] = [1.35, 0.42, 0.06];

/** Warm studio lights over a dark, glossy floor that reflects the car, and a thin gold ring around the turntable. */
export function ShowroomLights() {
  return (
    <>
      <directionalLight position={[3, 2.5, 8]} intensity={0.9} color="#fff4e2" />
      <spotLight position={[4, 7, 5]} intensity={150} angle={0.5} penumbra={1} color="#fff0d6" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
      <spotLight position={[-6, 5, -5]} intensity={80} angle={0.6} penumbra={1} color="#ffc56b" />
      <Environment resolution={256} frames={1} environmentIntensity={1}>
        <color attach="background" args={["#120a05"]} />
        <Lightformer intensity={5} color="#fff8ec" position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[9, 1.6, 1]} />
        <Lightformer intensity={2.6} color="#ffd27a" position={[0, 2, 7]} scale={[11, 0.7, 1]} />
        <Lightformer intensity={2.6} color="#ffd27a" position={[0, 2, -7]} rotation-y={Math.PI} scale={[11, 0.7, 1]} />
        <Lightformer intensity={1.8} color="#ffe9bf" position={[8, 2, 0]} rotation-y={-Math.PI / 2} scale={[6, 1.5, 1]} />
        <Lightformer intensity={1.8} color="#ffbf52" position={[-8, 2, 0]} rotation-y={Math.PI / 2} scale={[6, 1.5, 1]} />
      </Environment>
      <mesh rotation-x={-Math.PI / 2} position-y={0.012}>
        <torusGeometry args={[3.05, 0.014, 12, 200]} />
        <meshBasicMaterial color={GOLD} toneMapped={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[3.05, 96]} />
        <meshStandardMaterial color="#1a0f08" metalness={0.3} roughness={0.55} envMapIntensity={0.25} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.01} receiveShadow>
        <circleGeometry args={[30, 64]} />
        {/* Polished dark stone: a soft, blurred reflection of the car. */}
        <MeshReflectorMaterial color="#120a05" roughness={0.85} metalness={0.35} blur={[400, 120]} resolution={512} mixBlur={1} mixStrength={6} depthScale={1} minDepthThreshold={0.6} maxDepthThreshold={1.4} mirror={0} />
      </mesh>
    </>
  );
}
