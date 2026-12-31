// Exports the workspace and its baked, looping animation to a GLB.
// Run through `npm run export:workspace`, which also compresses the result.
import "./node-shims.js";
import fs from "node:fs";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { createDeveloper } from "../src/components/canvas/workspace/developer.js";
import { createChair, createDesk, createLaptop } from "../src/components/canvas/workspace/furniture.js";
import { createIcon, ICONS } from "../src/components/canvas/workspace/icons.js";
import { LOOP, samplePose } from "../src/components/canvas/workspace/motion.js";

const FPS = 24;
const scene = new THREE.Scene();
scene.name = "DeveloperWorkspace";
const developer = createDeveloper();
const icons = ICONS.map(createIcon);
const workspace = new THREE.Group();
workspace.name = "Workspace";
workspace.rotation.y = -1.12;
workspace.scale.setScalar(1.1);
workspace.add(developer.root, createDesk(), createChair(), createLaptop().root);
scene.add(workspace, ...icons.map((i) => i.root));

// GLB node names must be unique for the animation to bind
const seen = new Map();
scene.traverse((o) => {
  const base = o.name || (o.isMesh ? `${o.parent.name}-mesh` : "node");
  const n = seen.get(base) ?? 0;
  seen.set(base, n + 1);
  o.name = THREE.PropertyBinding.sanitizeNodeName(n ? `${base}_${n}` : base);
});

const nodes = [];
scene.traverse((o) => !o.isMesh && o !== scene && nodes.push({ o, position: [], quaternion: [], scale: [] }));
const times = [];
for (let f = 0; f <= LOOP * FPS; f++) {
  const t = f / FPS;
  times.push(t);
  developer.pose(samplePose(t));
  icons.forEach((icon) => icon.pose(t, LOOP));
  for (const n of nodes) for (const key of ["position", "quaternion", "scale"]) n[key].push(...n.o[key].toArray());
}
const tracks = nodes.flatMap(({ o, ...values }) =>
  Object.entries(values).flatMap(([key, list]) => {
    const size = key === "quaternion" ? 4 : 3;
    if (list.every((x, i) => Math.abs(x - list[i % size]) < 1e-6)) return []; // never moves
    const Track = key === "quaternion" ? THREE.QuaternionKeyframeTrack : THREE.VectorKeyframeTrack;
    return [new Track(`${o.name}.${key}`, times, list).optimize()];
  }));

const clip = new THREE.AnimationClip("Working", LOOP, tracks);
const glb = await new GLTFExporter().parseAsync(scene, { binary: true, animations: [clip] });
fs.mkdirSync("exports", { recursive: true });
fs.writeFileSync("exports/developer-workspace.raw.glb", new Uint8Array(glb));
console.log(`Exported ${tracks.length} tracks, ${(glb.byteLength / 1e6).toFixed(2)} MB before compression`);
