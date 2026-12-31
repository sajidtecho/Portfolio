import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { group, limb, mergeDirect, mesh, pillow, v } from "./geometry.js";

// Metres, in the developer's own frame: he faces +Z and +X is his left.
export const DESK_TOP = 0.74;
export const LAPTOP = { position: [0.05, DESK_TOP, 0.44], yaw: -0.7 };

const box = (w, h, d, r = 0.006) => new RoundedBoxGeometry(w, h, d, 2, r);
const std = (color, roughness, metalness = 0, extra) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

export function createDesk() {
  const top = std("#34343f", 0.36, 0.1);
  const metal = std("#4a4a58", 0.4, 0.6);
  const ceramic = std("#d9d6e4", 0.35);
  const desk = group("Desk");
  desk.add(mesh(box(1.12, 0.028, 0.64, 0.012), top, [0, DESK_TOP - 0.014, 0.54]));
  for (const x of [-0.46, 0.46]) {
    desk.add(
      mesh(box(0.035, 0.69, 0.05), metal, [x, 0.37, 0.58]),
      mesh(box(0.045, 0.022, 0.54), metal, [x, 0.011, 0.55]),
      mesh(box(0.035, 0.022, 0.5), metal, [x, 0.7, 0.55]));
  }
  desk.add(mesh(box(0.92, 0.05, 0.02), metal, [0, 0.66, 0.6]));

  // Mug: an open lathe with a handle
  const profile = [[0, 0], [0.03, 0], [0.034, 0.005], [0.036, 0.085], [0.033, 0.087], [0.031, 0.075], [0, 0.072]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  desk.add(
    mesh(new THREE.LatheGeometry(profile, 28), ceramic, [0.42, DESK_TOP, 0.68]),
    mesh(new THREE.TorusGeometry(0.022, 0.005, 8, 20), ceramic, [0.42, DESK_TOP + 0.045, 0.725], [0, Math.PI / 2, 0]));
  return mergeDirect(desk);
}

const CODE = [
  "import torch|import torch.nn as nn|from torch.optim import AdamW||class Portfolio(nn.Module):",
  "    def __init__(self, dim=256):|        super().__init__()|        self.encode = nn.Linear(64, dim)",
  "        self.attend = Attention(dim)|        self.head = nn.Linear(dim, 1)||    def forward(self, x):",
  "        h = self.encode(x).relu()|        h = h + self.attend(h)|        return self.head(h)||model = Portfolio()",
  "optimizer = AdamW(model.parameters())||for epoch in range(epochs):|    loss = step(model, batch)",
  "    loss.backward()|    optimizer.step()|    optimizer.zero_grad()||print(\"ready to deploy\")||",
].join("|").split("|");

const TOKEN = /(".*?"|\b(?:import|as|from|class|def|return|for|in|self|super|print)\b|\b\d+\b|\b\w+(?=\()|[^\s\w]+|\w+|\s+)/g;
const colorOf = (token) =>
  /^"/.test(token) ? "#a5d6a7"
    : /^(import|as|from|class|def|return|for|in)$/.test(token) ? "#c792ea"
      : /^(self|super)$/.test(token) ? "#f78c9c"
        : /^\d+$/.test(token) ? "#f7a76c"
          : /^[^\w\s]/.test(token) ? "#89ddff" : "#d6deeb";

function canvasTexture(width, height, draw) {
  if (typeof document === "undefined") return null; // the Node exporter has no canvas
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function codeTexture() {
  const texture = canvasTexture(512, 1024, (c) => {
    c.fillStyle = "#12131f";
    c.fillRect(0, 0, 512, 1024);
    c.font = "600 19px Consolas, Menlo, monospace";
    const row = 1024 / CODE.length;
    CODE.forEach((line, i) => {
      const y = (i + 0.7) * row;
      c.fillStyle = "#4b5072";
      c.fillText(String(i + 1).padStart(2), 8, y);
      let x = 46;
      for (const token of line.match(TOKEN) ?? []) {
        c.fillStyle = colorOf(token);
        c.fillText(token, x, y);
        x += c.measureText(token).width;
      }
    });
  });
  if (texture) {
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.y = 0.42;
  }
  return texture;
}

const frameTexture = () => canvasTexture(512, 320, (c) => {
  c.fillStyle = "#1b1c2c";
  c.fillRect(0, 0, 512, 320);
  ["#ff5f57", "#febc2e", "#28c840"].forEach((color, i) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(16 + i * 17, 14, 5, 0, 7);
    c.fill();
  });
  c.fillStyle = "#12131f";
  c.fillRect(96, 4, 104, 26);
  c.fillStyle = "#d6deeb";
  c.font = "600 14px Consolas, monospace";
  c.fillText("model.py", 114, 21);
  c.fillStyle = "#3d4163";
  [70, 52, 62, 44, 58, 50, 66].forEach((w, i) => c.fillRect(14 + (i % 3) * 5, 48 + i * 25, w * 0.8, 8));
  c.fillStyle = "#7c4fd0";
  c.fillRect(0, 306, 512, 14);
});

/** Untextured stand-in for the code, used by the GLB export. */
function codeBars() {
  const bars = group("ScreenCodeBars", [0.082, 0.19, -0.0058]);
  const materials = new Map();
  const cell = 0.0044;
  CODE.slice(0, 14).forEach((line, row) => {
    let column = 0;
    for (const token of line.match(TOKEN) ?? []) {
      if (token.trim()) {
        const color = colorOf(token);
        if (!materials.has(color)) materials.set(color, new THREE.MeshBasicMaterial({ color }));
        const w = token.length * cell;
        bars.add(mesh(new THREE.PlaneGeometry(w * 0.92, 0.0045), materials.get(color), [-(column * cell + w / 2), -row * 0.0112, 0], [0, Math.PI, 0]));
      }
      column += token.length;
    }
  });
  return mergeDirect(bars);
}

export function createLaptop() {
  const shell = std("#8d90a0", 0.3, 0.85);
  const dark = std("#15151c", 0.5, 0.2);
  const keyMaterial = std("#25252f", 0.6);
  const laptop = group("Laptop", LAPTOP.position);
  laptop.rotation.y = LAPTOP.yaw;

  const base = group("LaptopBase", null, [
    mesh(box(0.34, 0.014, 0.235, 0.006), shell, [0, 0.009, 0]),
    mesh(box(0.3, 0.002, 0.106, 0.001), dark, [0, 0.0162, 0.04]),
    mesh(box(0.1, 0.001, 0.062, 0.0005), dark, [0, 0.0163, -0.066]),
  ]);
  for (let r = 0; r < 5; r++) {
    for (let k = 0; k < 13; k++) {
      if (r === 0 && k > 3 && k < 9) continue;
      base.add(mesh(new THREE.BoxGeometry(0.018, 0.003, 0.016), keyMaterial, [(k - 6) * 0.0222, 0.0185, r * 0.02]));
    }
  }
  base.add(mesh(new THREE.BoxGeometry(0.106, 0.003, 0.016), keyMaterial, [0, 0.0185, 0]));

  const lid = group("LaptopLid", [0, 0.014, 0.116]);
  lid.rotation.x = 0.3; // tilted away from him
  const body = group("LaptopShell", null, [
    mesh(box(0.34, 0.225, 0.007, 0.003), shell, [0, 0.114, 0]),
    mesh(box(0.332, 0.217, 0.002, 0.001), dark, [0, 0.114, -0.0035]),
  ]);
  // Screens face -Z, towards him
  const display = (name, w, h, x, y, z, map, fallback) => {
    const m = mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map, color: map ? "#ffffff" : fallback, toneMapped: false }), [x, y, z], [0, Math.PI, 0]);
    m.name = name;
    m.castShadow = m.receiveShadow = false;
    return m;
  };
  const code = codeTexture();
  lid.add(mergeDirect(body),
    display("Screen", 0.318, 0.199, 0, 0.115, -0.0049, frameTexture(), "#1b1c2c"),
    display("ScreenCode", 0.258, 0.17, -0.03, 0.1125, -0.0054, code, "#12131f"));
  if (!code) lid.add(codeBars());
  laptop.add(mergeDirect(base), lid);
  return { root: laptop, code };
}

export function createChair() {
  const fabric = std("#33333f", 0.8);
  const plastic = std("#22222b", 0.45, 0.1);
  const metal = std("#555563", 0.28, 0.9);
  const accent = std("#7c3aed", 0.5, 0.1);
  const chair = group("Chair");

  // Backrest curves around the back and leans slightly
  const back = (q) => {
    const y = q.y / 0.3;
    q.x *= 1 - 0.14 * y * y;
    q.z += q.x * q.x * 0.9 - 0.075 * (y + 0.6) + 0.03 * Math.exp(-((y + 0.45) ** 2) * 8);
    return q;
  };
  chair.add(
    mesh(pillow(0.47, 0.085, 0.47, 5, (q) => (q.y -= Math.max(0, q.z - 0.12) * 0.25, q)), fabric, [0, 0.435, 0.03]),
    mesh(pillow(0.43, 0.03, 0.43, 6), plastic, [0, 0.385, 0.02]),
    mesh(pillow(0.45, 0.6, 0.06, 4.5, back, 40, 28), fabric, [0, 0.81, -0.225]),
    mesh(pillow(0.46, 0.61, 0.026, 6, back, 40, 28), plastic, [0, 0.81, -0.252]),
    mesh(limb([v(0, 0.37, -0.05), v(0, 0.38, -0.26), v(0, 0.5, -0.29), v(0, 0.66, -0.275)], [0.022, 0.024, 0.02]), plastic),
    mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 20), metal, [0, 0.27, 0]),
    mesh(new THREE.CylinderGeometry(0.034, 0.04, 0.12, 20), plastic, [0, 0.15, 0]));

  for (const s of [-1, 1]) {
    const seam = [-0.26, -0.13, 0, 0.13, 0.26].map((y) => back(v(s * 0.205, y, 0.018)).add(v(0, 0.81, -0.212)));
    chair.add(
      mesh(limb(seam, [0.004, 0.004], { radial: 6, steps: 16 }), accent),
      mesh(limb([v(s * 0.19, 0.4, -0.02), v(s * 0.27, 0.42, -0.03), v(s * 0.275, 0.52, -0.03), v(s * 0.275, 0.63, -0.03)], [0.014, 0.014], { radial: 10 }), plastic),
      mesh(pillow(0.07, 0.028, 0.24, 4), plastic, [s * 0.275, 0.645, 0]));
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const x = Math.cos(a), z = Math.sin(a);
    chair.add(
      mesh(limb([v(0, 0.105, 0), v(x * 0.15, 0.09, z * 0.15), v(x * 0.29, 0.07, z * 0.29)], [0.026, 0.016], { radial: 10, steps: 8 }), metal),
      mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.036, 18), plastic, [x * 0.29, 0.03, z * 0.29], [Math.PI / 2, 0, a + 1]));
  }
  return mergeDirect(chair);
}

/** Dark floor that fades out at its edge so it blends into any page background. */
export function createFloor() {
  const alphaMap = canvasTexture(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 20, 128, 128, 128);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.55, "#999");
    g.addColorStop(1, "#000");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
  const material = std("#20202b", 0.42, 0.3, { transparent: true, depthWrite: false, alphaMap });
  const floor = mesh(new THREE.CircleGeometry(1.25, 48), material, [0, 0, 0.2], [-Math.PI / 2, 0, 0]);
  floor.name = "Floor";
  floor.castShadow = false;
  return floor;
}
