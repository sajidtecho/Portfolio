import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import "../scripts/node-shims.js";
import { LOOP, damp, fitDistance, samplePose } from "../src/components/canvas/workspace/motion.js";
import { createDeveloper } from "../src/components/canvas/workspace/developer.js";
import { createChair, createDesk, createLaptop, LAPTOP } from "../src/components/canvas/workspace/furniture.js";
import { ICONS, createIcon } from "../src/components/canvas/workspace/icons.js";
import { countTriangles, limb, loft, pillow, smoothstep, v } from "../src/components/canvas/workspace/geometry.js";

const flat = (p) => Object.values(p).flat(3).flatMap((x) => (typeof x === "object" ? flat(x) : [x]));

test("pose loops seamlessly and never jumps", () => {
  flat(samplePose(0)).forEach((x, i) => assert.ok(Math.abs(x - flat(samplePose(LOOP - 1e-6))[i]) < 1e-3));
  let previous = flat(samplePose(0));
  for (let f = 1; f <= LOOP * 60; f++) {
    const next = flat(samplePose(f / 60));
    next.forEach((x, i) => assert.ok(Number.isFinite(x) && Math.abs(x - previous[i]) < 0.36, `value ${i} at frame ${f}`));
    previous = next;
  }
});

test("eyes close fully and reopen", () => {
  const blinks = Array.from({ length: LOOP * 60 }, (_, f) => samplePose(f / 60).blink);
  assert.ok(Math.max(...blinks) > 0.97);
  assert.ok(blinks.filter((b) => b === 0).length > blinks.length * 0.85);
});

test("typing pauses while he looks up", () => {
  const peak = (from, to) => {
    let m = 0;
    for (let t = from; t < to; t += 0.02) m = Math.max(m, ...samplePose(t).hands[0].fingers);
    return m;
  };
  assert.ok(peak(2, 6) > 0.9);
  assert.ok(peak(9, 9.8) < 0.25);
});

test("damp is frame-rate independent; fitDistance backs off when narrow", () => {
  let x = 0;
  for (let i = 0; i < 10; i++) x = damp(x, 1, 5, 0.01);
  assert.ok(Math.abs(x - damp(0, 1, 5, 0.1)) < 1e-9);
  const region = { width: 2, height: 2, fov: 30 };
  assert.ok(fitDistance(0.5, region) > fitDistance(1, region));
  assert.equal(fitDistance(2, region), fitDistance(1, region));
  assert.ok(Number.isFinite(fitDistance(0, region)));
});

test("smoothstep works with bounds in either order", () => {
  assert.deepEqual([0, 0.5, 1].map((x) => smoothstep(0, 1, x)), [0, 0.5, 1]);
  assert.deepEqual([0, 0.5, 1].map((x) => smoothstep(1, 0, x)), [1, 0.5, 0]);
});

test("sculpted surfaces face outwards", () => {
  const volume = (g) => {
    const p = g.attributes.position, a = v(), b = v(), c = v();
    let sum = 0;
    for (let i = 0; i < g.index.count; i += 3) {
      [a, b, c].forEach((q, k) => q.fromBufferAttribute(p, g.index.getX(i + k)));
      sum += a.dot(b.cross(c)) / 6;
    }
    return sum;
  };
  assert.ok(volume(pillow(1, 1, 1)) > 0);
  assert.ok(volume(limb([v(0, 0, 0), v(0, 1, 0.2)], [0.1, 0.1])) > 0);
  assert.ok(volume(loft([[0, 0, 1, 1], [1, 0, 1, 1], [2, 0, 1, 1]])) > 0);
});

test("nine named icons within budget, geometry finite", () => {
  assert.deepEqual(ICONS.map((i) => i.label).sort(),
    ["AWS", "Docker", "GitHub", "Java", "JavaScript", "MongoDB", "Node.js", "Python", "React"]);
  const roots = [createDeveloper().root, createDesk(), createChair(), createLaptop().root, ...ICONS.map((d, i) => createIcon(d, i).root)];
  const counts = roots.map((r) => [r.name, countTriangles(r)]);
  const total = counts.reduce((s, [, n]) => s + n, 0);
  console.log(counts, total);
  for (const [name, n] of counts) assert.ok(n > 400, `${name} is missing geometry`);
  assert.ok(total < 120_000, `${total} triangles`);
  for (const r of roots) r.traverse((o) => o.isMesh && assert.ok(o.geometry.attributes.position.array.every(Number.isFinite), r.name));
});

test("fingertips stay just above the keyboard for the whole loop", () => {
  const dev = createDeveloper();
  const inverse = new THREE.Matrix4().makeRotationY(LAPTOP.yaw).setPosition(...LAPTOP.position).invert();
  for (let t = 0; t < LOOP; t += 0.1) {
    dev.pose(samplePose(t));
    dev.root.updateMatrixWorld(true);
    for (const name of ["FingerL0", "FingerL3", "FingerR0", "FingerR3"]) {
      const tip = v(0, -0.026, 0.053).applyMatrix4(dev.root.getObjectByName(name).matrixWorld).applyMatrix4(inverse);
      assert.ok(tip.y > 0.004 && tip.y < 0.055, `${name} height ${tip.y.toFixed(3)} at ${t.toFixed(1)}`);
      assert.ok(Math.abs(tip.x) < 0.16 && tip.z > -0.06 && tip.z < 0.11, `${name} off keyboard ${tip.x},${tip.z}`);
    }
  }
});
