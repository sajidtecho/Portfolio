import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ICON_PATHS } from "./iconPaths.js";
import { group, mergeDirect, mesh } from "./geometry.js";

// Position in metres around the scene centre. `compact` icons remain on phones.
export const ICONS = [
  { id: "python", label: "Python", position: [-0.86, 1.5, 0.12], size: 0.23, compact: true },
  { id: "react", label: "React", position: [-0.42, 1.8, -0.35], size: 0.25, compact: true },
  { id: "javascript", label: "JavaScript", position: [0.05, 1.98, -0.6], size: 0.2 },
  { id: "java", label: "Java", position: [0.52, 1.78, -0.25], size: 0.25, compact: true },
  { id: "node", label: "Node.js", position: [0.9, 1.42, 0.1], size: 0.22 },
  { id: "aws", label: "AWS", position: [1.04, 0.98, -0.35], size: 0.27, compact: true },
  { id: "docker", label: "Docker", position: [-1.08, 1.04, -0.3], size: 0.27, compact: true },
  { id: "mongodb", label: "MongoDB", position: [-1.02, 0.55, 0.25], size: 0.24 },
  { id: "github", label: "GitHub", position: [0.94, 0.5, 0.3], size: 0.21, compact: true },
];

// Colour per separate outline, given its centre in a 0..1 box with y downwards
const PAINT = {
  python: (x, y) => (x + y < 1 ? "#4b8bbe" : "#ffd43b"),
  javascript: () => "#f7df1e",
  java: (x, y) => (y < 0.52 ? "#f89820" : "#5b8fc7"),
  node: () => "#5fa04e",
  aws: (x, y) => (y < 0.56 ? "#f2f3f5" : "#ff9900"),
  docker: () => "#2496ed",
  mongodb: () => "#47a248",
  github: () => "#f0f2f6",
};

const finish = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.34, metalness: 0.15, emissive: color, emissiveIntensity: 0.1 });

function logo(id) {
  const out = group(`${id}-logo`);
  if (id === "react") {
    const m = finish("#61dafb");
    out.add(mesh(new THREE.SphereGeometry(0.095, 24, 16), m));
    for (let i = 0; i < 3; i++) {
      out.add(mesh(new THREE.TorusGeometry(0.46, 0.028, 10, 56), m, null, [0, 0, (i * Math.PI) / 3], [1, 0.38, 1.3]));
    }
    return mergeDirect(out);
  }

  const svg = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${ICON_PATHS[id]}"/></svg>`);
  const shapes = svg.paths.flatMap((path) => SVGLoader.createShapes(path));
  const bounds = new THREE.Box2().setFromPoints(shapes.flatMap((s) => s.getPoints(6)));
  const size = bounds.getSize(new THREE.Vector2());
  const centre = bounds.getCenter(new THREE.Vector2());
  const unit = 1 / Math.max(size.x, size.y);
  const materials = new Map();
  for (const shape of shapes) {
    const c = new THREE.Box2().setFromPoints(shape.getPoints(6)).getCenter(new THREE.Vector2());
    const color = PAINT[id]((c.x - bounds.min.x) / size.x, (c.y - bounds.min.y) / size.y);
    if (!materials.has(color)) materials.set(color, finish(color));
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.13 / unit, curveSegments: 5, bevelEnabled: true, bevelThickness: 0.014 / unit, bevelSize: 0.007 / unit, bevelSegments: 2,
    });
    // SVG y points down; a half turn around X rights it without mirroring normals
    g.translate(-centre.x, -centre.y, -0.065 / unit).scale(unit, unit, unit).scale(1, -1, 1);
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i += 9) {
      for (let k = 0; k < 3; k++) {
        [p[i + 3 + k], p[i + 6 + k]] = [p[i + 6 + k], p[i + 3 + k]];
        [n[i + 3 + k], n[i + 6 + k]] = [n[i + 6 + k], n[i + 3 + k]];
      }
    }
    out.add(mesh(g, materials.get(color)));
  }
  const ink = new THREE.MeshStandardMaterial({ color: "#16161d", roughness: 0.5 });
  if (id === "javascript") out.add(mesh(new RoundedBoxGeometry(0.97, 0.97, 0.07, 2, 0.02), ink));
  if (id === "github") out.add(mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.07, 40), ink, null, [Math.PI / 2, 0, 0]));
  return mergeDirect(out);
}

export function createIcon(def, index) {
  const root = group(def.label, def.position);
  const spin = group(`${def.id}-spin`, null, [logo(def.id)]);
  spin.scale.setScalar(def.size);
  root.add(spin);

  const materials = [];
  spin.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = o.receiveShadow = false;
      if (o.material.emissiveIntensity && o.material.emissive.getHex()) materials.push(o.material);
    }
  });

  const TAU = Math.PI * 2;
  /** `hover` runs 0..1. Whole-number cycles per `loop` seconds keep the motion seamless. */
  const pose = (t, loop, hover = 0) => {
    const w = (cycles, phase) => Math.sin((t / loop) * TAU * cycles + phase + index * 2.4);
    root.position.set(
      def.position[0] + 0.014 * w(2, 1),
      def.position[1] + 0.034 * w(3 + (index % 3), 0),
      def.position[2] + 0.02 * w(2, 2) + 0.22 * hover);
    spin.rotation.set(0.1 * w(2, 0.5) * (1 - hover), 0.52 * w(2 + (index % 2), 0) * (1 - hover), 0.05 * w(3, 2) * (1 - hover));
    spin.scale.setScalar(def.size * (1 + 0.2 * hover));
    for (const m of materials) m.emissiveIntensity = 0.1 + 0.38 * hover;
  };
  return { def, root, pose };
}
