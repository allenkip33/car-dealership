"use client";

import { useGLTF } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { KTX2Loader } from "three-stdlib";

let ktx2: KTX2Loader | null = null;

interface Props {
  url: string;
  /** The colour the car is listed in. Used to find which material is the paint. */
  listedColor: string;
  /** A new paint colour, or nothing to keep the model's own. */
  paint?: string;
}

type Painted = THREE.MeshStandardMaterial;

/** How much surface each material covers, so the paint can be told apart from small trim. */
function areaByMaterial(root: THREE.Object3D) {
  const areas = new Map<Painted, number>();
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  root.traverse((part) => {
    const mesh = part as THREE.Mesh;
    if (!mesh.isMesh) return;
    const material = mesh.material as Painted;
    if (Array.isArray(material) || !material.color) return;
    const position = mesh.geometry.attributes.position;
    const index = mesh.geometry.index;
    const count = index ? index.count : position.count;
    let area = 0;
    for (let i = 0; i < count; i += 3) {
      const [i0, i1, i2] = index ? [index.getX(i), index.getX(i + 1), index.getX(i + 2)] : [i, i + 1, i + 2];
      a.fromBufferAttribute(position, i0).applyMatrix4(mesh.matrixWorld);
      b.fromBufferAttribute(position, i1).applyMatrix4(mesh.matrixWorld);
      c.fromBufferAttribute(position, i2).applyMatrix4(mesh.matrixWorld);
      area += b.sub(a).cross(c.sub(a)).length() / 2;
    }
    areas.set(material, (areas.get(material) ?? 0) + area);
  });
  return areas;
}

/**
 * Guesses which material is the body paint: a material named like paint, or else the large
 * material closest to the colour the car is listed in.
 */
function findPaint(root: THREE.Object3D, listedColor: string): Painted | null {
  const areas = areaByMaterial(root);
  const total = [...areas.values()].reduce((s, v) => s + v, 0);
  const large = [...areas].filter(([m, area]) => area > total * 0.04 && !m.transparent && m.opacity === 1);
  const skip = /glass|window|light|lamp|chrome|tyre|tire|rubber|rim|wheel|interior|seat|plate|grill|black|plastic|carbon/i;
  const named = large.filter(([m]) => /paint|body|exterior|carpaint|colou?r/i.test(m.name) && !skip.test(m.name));
  if (named.length) return named.sort((x, y) => y[1] - x[1])[0][0];
  const target = new THREE.Color(listedColor);
  const distance = (m: Painted) => {
    const { r, g, b } = m.color;
    return Math.hypot(r - target.r, g - target.g, b - target.b);
  };
  const best = large.filter(([m]) => !skip.test(m.name)).sort((x, y) => distance(x[0]) - distance(y[0]))[0];
  return best && distance(best[0]) < 0.35 ? best[0] : null;
}

/**
 * Model files often carry extras: outline lines, a ground sheet, or stray pieces far away.
 * Hides those and returns the meshes that make up the car itself.
 */
function keepCarParts(root: THREE.Object3D): THREE.Mesh[] {
  root.updateMatrixWorld(true);
  const meshes: { mesh: THREE.Mesh; box: THREE.Box3; size: THREE.Vector3; points: number }[] = [];
  root.traverse((part) => {
    if ((part as THREE.Line).isLine || (part as THREE.Points).isPoints) part.visible = false;
    const mesh = part as THREE.Mesh;
    if (!mesh.isMesh || !mesh.visible) return;
    const box = new THREE.Box3().setFromObject(mesh, true);
    meshes.push({ mesh, box, size: box.getSize(new THREE.Vector3()), points: mesh.geometry.attributes.position.count });
  });
  if (meshes.length < 2) return meshes.map((m) => m.mesh);

  // The biggest mesh by detail is almost always the body: it sets the scale for the rest.
  const body = meshes.reduce((a, b) => (b.points > a.points ? b : a));
  const centre = body.box.getCenter(new THREE.Vector3());
  const reach = body.size.length() * 1.5;
  return meshes
    .filter((m) => {
      const flat = m.size.y < 0.02 * Math.max(m.size.x, m.size.z);
      const ground = flat && Math.max(m.size.x, m.size.z) > body.size.length() * 0.9;
      const stray = m.box.getCenter(new THREE.Vector3()).distanceTo(centre) > reach;
      if (ground || stray) m.mesh.visible = false;
      return !ground && !stray;
    })
    .map((m) => m.mesh);
}

/** A real car from a .glb file, turned to face the camera, scaled to 4.6 m and stood on the floor. */
export function CarModel({ url, listedColor, paint }: Props) {
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  const { scene } = useGLTF(url, "/decoders/draco/", true, (loader) => {
    ktx2 ??= new KTX2Loader().setTranscoderPath("/decoders/basis/").detectSupport(gl);
    loader.setKTX2Loader(ktx2);
  });

  const { car, paintMaterial } = useMemo(() => {
    const car = scene.clone();
    const kept = keepCarParts(car);
    // Parts only know their true place after this, so measure after it each time.
    // "true" reads every point: compressed files store bounds that are only rough.
    const measure = () => {
      car.updateMatrixWorld(true);
      const box = new THREE.Box3();
      for (const mesh of kept) box.union(new THREE.Box3().setFromObject(mesh, true));
      return box;
    };
    const size = measure().getSize(new THREE.Vector3());
    if (size.z > size.x) car.rotation.y = Math.PI / 2;
    car.scale.multiplyScalar(4.6 / Math.max(size.x, size.z));
    const box = measure();
    const middle = box.getCenter(new THREE.Vector3());
    car.position.sub(new THREE.Vector3(middle.x, box.min.y, middle.z));

    // The paint gets its own copy, so repainting this car leaves the cached file alone.
    const found = findPaint(car, listedColor);
    const own = found?.clone() ?? null;
    car.traverse((part) => {
      const mesh = part as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = mesh.receiveShadow = true;
      if (own && mesh.material === found) mesh.material = own;
    });
    return { car, paintMaterial: own };
  }, [scene, listedColor]);

  const original = useMemo(() => paintMaterial?.color.clone(), [paintMaterial]);
  useEffect(() => {
    // The scene only redraws when asked, so ask after a repaint.
    if (paintMaterial && original) paintMaterial.color.set(paint ?? original);
    invalidate();
  }, [paint, paintMaterial, original, invalidate]);
  return <primitive object={car} />;
}
