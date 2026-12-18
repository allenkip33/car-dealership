// Copies the decoders for compressed 3D files out of three.js, so they match its version
// and load from this site instead of another one. Runs after every npm install.
import { cpSync } from "node:fs";

const from = "node_modules/three/examples/jsm/libs";
cpSync(`${from}/draco/gltf`, "public/decoders/draco", { recursive: true });
cpSync(`${from}/basis`, "public/decoders/basis", { recursive: true });
console.log("3D decoders copied to public/decoders");
