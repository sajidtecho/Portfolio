import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Small sculpting toolkit. All shapes share vertices around seams, so shading stays smooth.

export const v = (x, y, z) => new THREE.Vector3(x, y, z);
export const gauss = (d, sigma) => Math.exp(-(d * d) / (2 * sigma * sigma));
/** 0 at `a`, 1 at `b`. Unlike the Three.js helper, `a` may be larger than `b`. */
export const smoothstep = (a, b, x) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function fromRings(rings, first, last) {
  const n = rings[0].length;
  const positions = [first, ...rings.flat(), last].flatMap((p) => [p.x, p.y, p.z]);
  const index = [];
  const at = (r, i) => 1 + r * n + (i % n);
  const end = 1 + rings.length * n;
  for (let i = 0; i < n; i++) {
    index.push(0, at(0, i + 1), at(0, i));
    for (let r = 0; r < rings.length - 1; r++) {
      const a = at(r, i), b = at(r, i + 1), c = at(r + 1, i), d = at(r + 1, i + 1);
      index.push(a, b, c, b, d, c);
    }
    index.push(end, at(rings.length - 1, i), at(rings.length - 1, i + 1));
  }
  // Whichever way the rings run, make the surface face outwards
  let volume = 0;
  const a = v(), b = v(), c = v();
  for (let i = 0; i < index.length; i += 3) {
    a.fromArray(positions, index[i] * 3).sub(first);
    b.fromArray(positions, index[i + 1] * 3).sub(first);
    c.fromArray(positions, index[i + 2] * 3).sub(first);
    volume += a.dot(b.cross(c));
  }
  if (volume < 0) index.reverse();
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** Sphere whose surface is `fn(direction) -> Vector3`. `focus` packs vertices towards +Z. */
export function sculpt(fn, radial = 24, rows = 16, focus = 0) {
  const point = (theta, u) => {
    const phi = u + focus * Math.sin(u);
    return fn(v(-Math.sin(theta) * Math.sin(phi), Math.cos(theta), -Math.sin(theta) * Math.cos(phi)));
  };
  const rings = [];
  for (let r = 1; r < rows; r++) {
    const ring = [];
    for (let i = 0; i < radial; i++) ring.push(point((r / rows) * Math.PI, (i / radial) * Math.PI * 2));
    rings.push(ring);
  }
  return fromRings(rings, point(0, 0), point(Math.PI, 0));
}

/** Open surface patch: `fn(u, w)` with both inputs 0..1. */
export function patch(fn, columns, rows) {
  const positions = [], index = [];
  for (let r = 0; r <= rows; r++) for (let c = 0; c <= columns; c++) positions.push(...fn(c / columns, r / rows).toArray());
  const n = columns + 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      const a = r * n + c;
      index.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** Soft box. Higher `p` is squarer. `bend` receives each point for extra shaping. */
export function pillow(w, h, d, p = 5, bend = (q) => q, radial = 32, rows = 20) {
  return sculpt((n) => {
    const k = (Math.abs(n.x) ** p + Math.abs(n.y) ** p + Math.abs(n.z) ** p) ** (-1 / p);
    return bend(v((n.x * k * w) / 2, (n.y * k * h) / 2, (n.z * k * d) / 2));
  }, radial, rows);
}

/** Tube through points with changing radius, rounded ends and optional cloth folds. */
export function limb(points, radii, { radial = 14, steps = 18, folds = 0, flat = 1 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points, false, "centripetal");
  const { normals, binormals, tangents } = curve.computeFrenetFrames(steps, false);
  const radiusAt = (t) => {
    const x = t * (radii.length - 1);
    const i = Math.min(radii.length - 2, Math.floor(x));
    return THREE.MathUtils.lerp(radii[i], radii[i + 1], smoothstep(0, 1, x - i));
  };
  const ring = (centre, k, r, wobble = 0) =>
    Array.from({ length: radial }, (_, i) => {
      const a = -(i / radial) * Math.PI * 2;
      const rr = r * (1 + wobble * Math.sin(a * 2 + k * 0.55));
      return centre.clone()
        .addScaledVector(normals[k], Math.cos(a) * rr)
        .addScaledVector(binormals[k], Math.sin(a) * rr * flat);
    });
  const rings = [];
  const cap = (k, sign) => {
    const r = radiusAt(k / steps);
    const c = curve.getPoint(k / steps);
    const out = [0.35, 0.7].map((f) =>
      ring(c.clone().addScaledVector(tangents[k], sign * r * Math.sin((f * Math.PI) / 2)), k, r * Math.cos((f * Math.PI) / 2)));
    return { out, tip: c.clone().addScaledVector(tangents[k], sign * r) };
  };
  const start = cap(0, -1), end = cap(steps, 1);
  rings.push(...start.out.reverse());
  for (let k = 0; k <= steps; k++) {
    const t = k / steps;
    const crease = folds * Math.sin(t * Math.PI) * (Math.sin(t * 29) + 0.6 * Math.sin(t * 47 + 1));
    rings.push(ring(curve.getPoint(t), k, radiusAt(t) * (1 + crease), folds * 0.8));
  }
  rings.push(...end.out);
  return fromRings(rings, start.tip, end.tip);
}

/** Horizontal cross-sections [y, z, rx, rz] blended into one body. */
export function loft(sections, { radial = 40, steps = 44, shape = (p) => p, p = 2.3 } = {}) {
  const pos = new THREE.CatmullRomCurve3(sections.map(([y, z]) => v(0, y, z)), false, "centripetal");
  const size = new THREE.CatmullRomCurve3(sections.map(([, , rx, rz]) => v(rx, rz, 0)), false, "catmullrom", 0.4);
  const rings = [];
  for (let k = 0; k <= steps; k++) {
    const c = pos.getPoint(k / steps), s = size.getPoint(k / steps);
    rings.push(Array.from({ length: radial }, (_, i) => {
      const a = (i / radial) * Math.PI * 2;
      const cx = Math.cos(a), cz = Math.sin(a);
      const m = (Math.abs(cx) ** p + Math.abs(cz) ** p) ** (-1 / p);
      return shape(v(cx * m * s.x, c.y, c.z + cz * m * s.y));
    }));
  }
  return fromRings(rings, pos.getPoint(0), pos.getPoint(1));
}

export const mesh = (geometry, material, position, rotation, scale) => {
  const m = new THREE.Mesh(geometry, material);
  if (position) m.position.set(...position);
  if (rotation) m.rotation.set(...rotation);
  if (scale) m.scale.set(...scale);
  m.castShadow = m.receiveShadow = true;
  return m;
};

export const group = (name, position, children = []) => {
  const g = new THREE.Group();
  g.name = name;
  if (position) g.position.set(...position);
  if (children.length) g.add(...children);
  return g;
};

/** Merge a group's direct meshes by material to keep draw calls low. */
export function mergeDirect(target) {
  const buckets = new Map();
  for (const child of [...target.children]) {
    if (!child.isMesh || child.userData.keep) continue;
    child.updateMatrix();
    const g = child.geometry.clone().applyMatrix4(child.matrix);
    for (const name of Object.keys(g.attributes)) {
      if (name !== "position" && name !== "normal") g.deleteAttribute(name);
    }
    g.clearGroups();
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    if (!buckets.has(child.material)) buckets.set(child.material, []);
    buckets.get(child.material).push(g);
    target.remove(child);
    child.geometry.dispose();
  }
  for (const [material, list] of buckets) target.add(mesh(mergeGeometries(list), material));
  return target;
}

export function countTriangles(root) {
  let total = 0;
  root.traverse((o) => {
    if (o.isMesh) total += (o.geometry.index ?? o.geometry.attributes.position).count / 3;
  });
  return total;
}

export function disposeTree(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.geometry.dispose();
    for (const m of [o.material].flat()) {
      m.map?.dispose();
      m.alphaMap?.dispose();
      m.dispose();
    }
  });
}
