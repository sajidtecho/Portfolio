import * as THREE from "three";
import { gauss, group, limb, loft, mergeDirect, mesh, pillow, sculpt, smoothstep, v } from "./geometry.js";
import { LAPTOP } from "./furniture.js";

export const LOOK = {
  skin: "#c68a63",
  lips: "#a65f4e",
  hair: "#1d1512",
  iris: "#4a2c1a",
  hoodie: "#17171d",
  trousers: "#2b3040",
  shoes: "#e4e2ea",
};

const HEAD_YAW = 0.24; // rests turned a little towards the viewer
const HEAD_PITCH = 0.15;
const EYE = { x: 0.0365, y: 0.004, z: 0.0755, r: 0.0205 };

/** Skull surface for a unit direction, in head space. */
function skull(n) {
  const p = v(n.x * 0.1, n.y * 0.134, n.z * 0.116);
  const low = Math.max(0, -n.y);
  p.x *= 1 - 0.3 * low ** 1.7;
  if (n.z < 0) p.z *= 1 - 0.4 * low ** 1.5;
  else p.z += 0.01 * low ** 2;
  if (n.z > 0) {
    const front = smoothstep(0.05, 0.5, n.z);
    const ax = Math.abs(p.x);
    const { y } = p;
    const socket = gauss(ax - EYE.x, 0.016) * gauss(y - EYE.y, 0.014);
    const brow = gauss(ax - 0.03, 0.026) * gauss(y - 0.034, 0.01);
    const cheek = gauss(ax - 0.05, 0.02) * gauss(y + 0.034, 0.02);
    const along = smoothstep(0.024, -0.03, y) * smoothstep(-0.046, -0.034, y);
    const nose = gauss(p.x, 0.0075 + 0.0045 * along) * (0.005 * gauss(y - 0.012, 0.016) + 0.0265 * along);
    const wings = gauss(ax - 0.0125, 0.0052) * gauss(y + 0.034, 0.0065);
    const lips = gauss(p.x, 0.02) * (gauss(y + 0.064, 0.005) + 1.2 * gauss(y + 0.0755, 0.0055));
    const crease = gauss(p.x, 0.022) * gauss(y + 0.0695, 0.0022);
    const chin = gauss(p.x, 0.022) * gauss(y + 0.107, 0.014);
    p.z += front * (-0.009 * socket + 0.004 * brow + 0.004 * cheek + nose + 0.009 * wings
      + 0.0048 * lips - 0.002 * crease + 0.006 * chin);
  }
  return p;
}

/** Hair cap: skull pushed outwards above the hairline and tucked under the skin below it. */
function hairCap(n) {
  const az = Math.abs(Math.atan2(n.x, n.z)); // 0 at the face, PI at the back
  const line = az < 1.05
    ? THREE.MathUtils.lerp(0.6, 0.4, smoothstep(0.35, 1.05, az))
    : az < 1.55
      ? THREE.MathUtils.lerp(0.4, 0.02, smoothstep(1.05, 1.3, az))
      : THREE.MathUtils.lerp(0.02, -0.5, smoothstep(1.55, 2.1, az));
  const on = smoothstep(line - 0.05, line + 0.09, n.y);
  const top = smoothstep(0.35, 0.95, n.y);
  const strands = 0.0016 * Math.sin(n.x * 46 + n.z * 5) * top;
  const lift = -0.008 + on * (0.0145 + top * 0.017 + 0.012 * top * smoothstep(-0.2, 0.6, n.z) + strands);
  return skull(n).addScaledVector(n, lift);
}

function createHead(mat) {
  const head = group("Head", [0, 0.128, 0.03]);
  const face = mesh(sculpt(skull, 88, 68, 0.5), mat.skin);

  const ray = new THREE.Raycaster();
  face.updateMatrixWorld();
  const surface = (x, y, out = 0) => {
    ray.set(v(x, y, 1), v(0, 0, -1));
    return v(x, y, (ray.intersectObject(face)[0]?.point.z ?? 0.08) + out);
  };

  const still = group("HeadShape", null, [face, mesh(sculpt(hairCap, 72, 48), mat.hair)]);

  // Swept-back locks break up the silhouette of the hair cap
  for (let i = 0; i < 11; i++) {
    const s = (i - 5) / 5;
    const at = (n, lift) => skull(n.clone().normalize()).addScaledVector(n.clone().normalize(), lift);
    const lean = 0.1 * Math.sin(i * 2.3);
    still.add(mesh(limb([
      at(v(s * 0.52, 0.72 - 0.1 * s * s, 0.72 - 0.2 * s * s), 0.004),
      at(v(s * 0.56 + 0.05, 0.92, 0.5), 0.034 - 0.012 * s * s + 0.003 * Math.sin(i * 3.1)),
      at(v(s * 0.6 + 0.1 + lean * 0.4, 1, 0.02), 0.03 - 0.008 * s * s),
      at(v(s * 0.6 + lean, 0.8, -0.62), 0.018),
    ], [0.007, 0.0165, 0.015, 0.004], { radial: 9, steps: 14 }), mat.hair));
  }

  for (const s of [-1, 1]) {
    still.add(
      mesh(sculpt((n) => v(n.x * 0.009, n.y * 0.03 + 0.004, n.z * (0.017 + 0.004 * n.y)), 18, 14), mat.skin, [s * 0.1, -0.006, -0.006], [0, s * 0.3, 0]),
      mesh(new THREE.TorusGeometry(0.017, 0.0042, 8, 22, 4.4), mat.skin, [s * 0.107, 0.002, -0.004], [0, s * (Math.PI / 2 - 0.35), 0.3], [0.8, 1.35, 1]));
    const rim = new THREE.TorusGeometry(0.0268, 0.0017, 8, 40);
    still.add(
      mesh(rim, mat.frame, [s * 0.0375, 0.001, 0.1115], [0, s * 0.16, 0], [1.08, 0.94, 1]),
      mesh(limb([v(s * 0.066, 0.008, 0.106), v(s * 0.099, 0.01, 0.07), v(s * 0.108, 0.012, 0.01), v(s * 0.106, 0.002, -0.012)], [0.0018, 0.0018], { radial: 6, steps: 12 }), mat.frame));
  }
  still.add(mesh(limb([v(-0.0095, 0.005, 0.1155), v(0, 0.0085, 0.119), v(0.0095, 0.005, 0.1155)], [0.0017, 0.0017], { radial: 6, steps: 8 }), mat.frame));
  head.add(mergeDirect(still));

  const mouth = group("Mouth", surface(0, -0.0695).toArray());
  const lip = [-0.023, -0.012, 0, 0.012, 0.023].map((x) => surface(x, -0.0695 + 5 * x * x, 0.0002).sub(mouth.position));
  mouth.add(mesh(limb(lip, [0.0008, 0.0021, 0.0008], { radial: 8, steps: 16 }), mat.lips));
  head.add(mouth);

  const eyes = [], lids = [], brows = [];
  const { r } = EYE;
  for (const s of [1, -1]) {
    const side = s > 0 ? "L" : "R";
    const eye = group(`Eye${side}`, [s * EYE.x, EYE.y, EYE.z]);
    const disc = (radius, angle, material) =>
      mesh(new THREE.SphereGeometry(radius, 22, 8, 0, Math.PI * 2, 0, angle).rotateX(Math.PI / 2), material);
    const ball = mesh(new THREE.SphereGeometry(r, 24, 18), mat.white);
    const glint = mesh(new THREE.SphereGeometry(0.0017, 8, 6), mat.glint, [0.004, 0.0055, r * 1.0]);
    eye.add(ball, disc(r * 1.012, 0.52, mat.iris), disc(r * 1.024, 0.26, mat.pupil), glint);
    eyes.push(eye);

    const lid = group(`Lid${side}`, eye.position.toArray());
    lid.add(
      mesh(new THREE.SphereGeometry(r * 1.075, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat.skin),
      mesh(new THREE.TorusGeometry(r * 1.075, 0.0011, 6, 26, Math.PI).rotateX(Math.PI / 2), mat.hair));
    lids.push(lid);
    const lower = mesh(new THREE.SphereGeometry(r * 1.06, 24, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat.skin, eye.position.toArray(), [0.56, 0, 0]);

    const brow = group(`Brow${side}`, [0, 0, 0]);
    brow.add(mesh(limb([[0.015, 0.0345], [0.03, 0.0405], [0.046, 0.0405], [0.06, 0.032]].map(([x, y]) => surface(s * x, y, 0.0012)),
      [0.0036, 0.0042, 0.0014], { radial: 8, steps: 14 }), mat.hair));
    brows.push(brow);
    head.add(eye, lid, lower, brow);
  }
  return { head, eyes, lids, brows, mouth };
}

function createHand(side, mat) {
  // Palm down, fingers towards +Z, origin at the wrist
  const hand = group(side > 0 ? "HandL" : "HandR");
  hand.add(mesh(pillow(0.066, 0.026, 0.082, 2.8, (q) => {
    const k = (q.z + 0.041) / 0.082;
    q.x *= 0.72 + 0.32 * k;
    q.y += 0.006 * Math.sin(k * Math.PI);
    return q;
  }, 20, 14), mat.skin, [0, 0, 0.038]));
  const fingers = [0, 1, 2, 3].map((i) => {
    const x = side * (0.0255 - i * 0.017) * -1; // index finger is nearest the other hand
    const len = [0.93, 1, 0.95, 0.77][i];
    const finger = group(`Finger${side > 0 ? "L" : "R"}${i}`, [x, 0.003, 0.07 - Math.abs(i - 1.2) * 0.0035]);
    finger.add(mesh(limb([v(0, 0, -0.008), v(0, 0.005, 0.02 * len), v(0, -0.004, 0.042 * len), v(0, -0.022, 0.053 * len)],
      [0.0086, 0.0082, 0.0064], { radial: 10, steps: 10 }), mat.skin));
    return finger;
  });
  const thumb = group(`Thumb${side > 0 ? "L" : "R"}`, [-side * 0.024, -0.004, 0.022]);
  thumb.add(mesh(limb([v(0, 0, 0), v(-side * 0.017, -0.006, 0.02), v(-side * 0.02, -0.012, 0.043)], [0.0115, 0.0095, 0.0074], { radial: 10, steps: 8 }), mat.skin));
  hand.add(...fingers, thumb);
  return { hand, fingers, thumb };
}

function createArm(side, mat) {
  const shoulder = v(side * 0.178, 1.0, 0.0);
  const wrist = v(side * 0.068, 0.043, -0.128)
    .applyAxisAngle(v(0, 1, 0), LAPTOP.yaw).add(v(...LAPTOP.position));
  // Two-bone reach: elbow hangs down, slightly out and back
  const upper = 0.275, fore = 0.262;
  const reach = wrist.clone().sub(shoulder);
  const d = Math.min(reach.length(), upper + fore - 0.002);
  const axis = reach.clone().normalize();
  const along = (upper * upper - fore * fore + d * d) / (2 * d);
  const pole = v(side * 0.55, -1, -0.25);
  pole.addScaledVector(axis, -pole.dot(axis)).normalize();
  const elbow = shoulder.clone().addScaledVector(axis, along)
    .addScaledVector(pole, Math.sqrt(Math.max(0, upper * upper - along * along)));

  const name = side > 0 ? "L" : "R";
  const sleeve = mesh(limb([shoulder.clone().add(v(-side * 0.035, 0.012, 0)), shoulder.clone().lerp(elbow, 0.35).add(v(side * 0.012, 0, 0)), elbow],
    [0.068, 0.064, 0.052], { radial: 20, steps: 28, folds: 0.045 }), mat.hoodie);

  const forearm = group(`Forearm${name}`, elbow.toArray());
  const tip = wrist.clone().sub(elbow);
  forearm.add(
    mesh(limb([v(0, 0, 0), tip.clone().multiplyScalar(0.45).add(v(0, -0.006, 0)), tip.clone().multiplyScalar(0.86)],
      [0.053, 0.047, 0.039], { radial: 20, steps: 28, folds: 0.05 }), mat.hoodie),
    mesh(limb([tip.clone().multiplyScalar(0.85), tip.clone().multiplyScalar(0.96)], [0.033, 0.031], { radial: 18, steps: 6 }), mat.rib),
    mesh(limb([tip.clone().multiplyScalar(0.88), tip.clone().multiplyScalar(1.03)], [0.023, 0.021], { radial: 14, steps: 6 }), mat.skin));
  mergeDirect(forearm);
  const parts = createHand(side, mat);
  parts.hand.position.copy(tip);
  parts.hand.rotation.set(0.1, LAPTOP.yaw - side * 0.12, 0);
  forearm.add(parts.hand);
  return { sleeve, forearm, ...parts, handYaw: parts.hand.rotation.y };
}

function createBody(mat) {
  const torso = group("Torso");
  // Side folds and a soft belly crease keep the fabric from looking like plastic
  const cloth = (p) => {
    const a = Math.atan2(p.z, p.x);
    const low = gauss(p.y - 0.62, 0.075);
    const k = 1 + low * 0.03 * Math.sin(p.y * 105 + Math.sin(a * 2) * 2.2) + 0.012 * Math.sin(a * 5 + p.y * 16);
    p.x *= k;
    p.z *= k;
    return p;
  };
  torso.add(
    mesh(loft([[0.46, -0.03, 0.15, 0.125], [0.5, -0.03, 0.172, 0.142], [0.58, -0.025, 0.18, 0.15], [0.7, -0.015, 0.172, 0.138],
      [0.83, -0.005, 0.184, 0.134], [0.94, 0, 0.196, 0.126], [1.01, 0.002, 0.188, 0.11], [1.06, 0.006, 0.14, 0.092],
      [1.1, 0.01, 0.088, 0.076], [1.12, 0.012, 0.066, 0.062]], { radial: 56, steps: 72, shape: cloth }), mat.hoodie),
    mesh(limb([v(0, 1.08, 0.008), v(0, 1.21, 0.032)], [0.053, 0.05], { radial: 24, steps: 8 }), mat.skin));

  // Hood: a thick collar that opens at the throat and pools behind the neck
  const collar = [];
  const radii = [];
  for (let i = 0; i <= 12; i++) {
    const a = -Math.PI * 0.93 + (i / 12) * Math.PI * 1.86;
    const back = (1 + Math.cos(a)) / 2;
    collar.push(v(Math.sin(a) * (0.07 + 0.022 * back), 1.078 + 0.052 * back, 0.012 - Math.cos(a) * (0.083 - 0.004 * back)));
    radii.push(0.015 + 0.03 * back ** 0.8);
  }
  torso.add(
    mesh(limb(collar, radii, { radial: 18, steps: 56, folds: 0.05 }), mat.hoodie),
    mesh(sculpt((n) => v(n.x * 0.118 * (1 - 0.35 * Math.max(0, -n.y)), n.y * 0.1, n.z * 0.05), 30, 20), mat.hoodie, [0, 1.055, -0.105], [0.22, 0, 0]));

  for (const s of [-1, 1]) {
    torso.add(
      mesh(limb([v(s * 0.026, 1.075, 0.096), v(s * 0.034, 1.03, 0.121), v(s * 0.036, 0.97, 0.134), v(s * 0.037, 0.915, 0.142)], [0.0032, 0.0032], { radial: 8, steps: 14 }), mat.cord),
      mesh(limb([v(s * 0.037, 0.916, 0.142), v(s * 0.037, 0.893, 0.144)], [0.0043, 0.0043], { radial: 8, steps: 4 }), mat.tip));
  }
  // Hem ribbing and front pocket
  torso.add(mesh(loft([[0.462, -0.03, 0.15, 0.126], [0.475, -0.03, 0.18, 0.15], [0.515, -0.03, 0.183, 0.153], [0.53, -0.03, 0.16, 0.135]], { radial: 48, steps: 12 }), mat.rib));

  const legs = group("Legs");
  for (const s of [-1, 1]) {
    legs.add(
      mesh(limb([v(s * 0.08, 0.53, -0.02), v(s * 0.1, 0.545, 0.2), v(s * 0.115, 0.535, 0.41)], [0.09, 0.082, 0.064], { radial: 22, steps: 26, folds: 0.03 }), mat.trousers),
      mesh(limb([v(s * 0.115, 0.53, 0.405), v(s * 0.118, 0.32, 0.4), v(s * 0.118, 0.1, 0.385)], [0.064, 0.056, 0.047], { radial: 20, steps: 26, folds: 0.045 }), mat.trousers),
      mesh(limb([v(s * 0.118, 0.115, 0.385), v(s * 0.118, 0.06, 0.39)], [0.032, 0.034], { radial: 14, steps: 4 }), mat.sock),
      mesh(pillow(0.088, 0.082, 0.25, 2.8, (q) => {
        const toe = smoothstep(-0.03, 0.12, q.z);
        if (q.y > 0) q.y *= 1 - 0.5 * toe;
        q.x *= 1 - 0.12 * smoothstep(0, -0.12, q.z);
        return q;
      }, 28, 18), mat.shoes, [s * 0.12, 0.055, 0.44], [0, s * 0.08, 0]),
      mesh(pillow(0.094, 0.026, 0.262, 3.4), mat.sole, [s * 0.12, 0.015, 0.441], [0, s * 0.08, 0]));
  }
  return { torso, legs: mergeDirect(legs) };
}

export function createDeveloper(look = {}) {
  const c = { ...LOOK, ...look };
  const std = (color, roughness = 0.8, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const mat = {
    skin: std(c.skin, 0.56), lips: std(c.lips, 0.5), hair: std(c.hair, 0.48), iris: std(c.iris, 0.25), pupil: std("#080606", 0.15),
    white: std("#f1ece6", 0.3), glint: new THREE.MeshBasicMaterial({ color: "#ffffff" }), frame: std("#0d0d12", 0.3, 0.4),
    hoodie: std(c.hoodie, 0.86), rib: std("#101015", 0.95), cord: std("#c9c4d8", 0.7), tip: std("#a78bfa", 0.3, 0.6),
    trousers: std(c.trousers, 0.88), sock: std("#0e0e13", 0.9), shoes: std(c.shoes, 0.55), sole: std("#8b5cf6", 0.5),
  };

  const root = group("Developer");
  const { torso, legs } = createBody(mat);
  const arms = [createArm(1, mat), createArm(-1, mat)];
  torso.add(arms[0].sleeve, arms[1].sleeve);
  mergeDirect(torso);
  const neck = group("Neck", [0, 1.17, 0.018]);
  const face = createHead(mat);
  neck.add(face.head);
  root.add(torso, legs, neck, arms[0].forearm, arms[1].forearm);

  const pose = (p) => {
    torso.scale.set(1 + 0.004 * p.breath, 1, 1 + 0.014 * p.breath);
    neck.position.y = 1.17 + 0.0022 * p.breath;
    neck.position.x = 0.0025 * p.sway;
    neck.rotation.set(HEAD_PITCH + p.headPitch, HEAD_YAW + p.headYaw, p.headRoll, "YXZ");
    face.eyes.forEach((eye) => eye.rotation.set(0.1 + p.gazeY, p.gazeX, 0));
    face.lids.forEach((lid) => (lid.rotation.x = THREE.MathUtils.lerp(-0.4, 0.5, p.blink)));
    face.brows.forEach((brow) => (brow.position.y = 0.0022 * p.smile - 0.0012 * p.blink));
    face.mouth.scale.x = 1 + 0.14 * p.smile;
    arms.forEach((arm, i) => {
      const h = p.hands[i];
      arm.forearm.rotation.set(h.lift, h.slide, 0);
      arm.hand.rotation.y = arm.handYaw - h.slide;
      arm.fingers.forEach((f, k) => (f.rotation.x = -0.12 + 0.3 * h.fingers[k]));
      arm.thumb.rotation.x = 0.16 * h.thumb;
    });
  };
  return { root, pose };
}
