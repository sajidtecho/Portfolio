// Pure motion for the workspace. Everything repeats exactly every LOOP seconds,
// so the live scene and the exported GLB clip share the same seamless animation.

export const LOOP = 24;
export const STILL_TIME = 4.5; // a relaxed mid-typing pose for reduced motion

const TAU = Math.PI * 2;
const BLINKS = [1.8, 5.9, 8.15, 11.7, 15.2, 15.55, 19.4, 22.6];
const BLINK_LENGTH = 0.2;

const smooth = (x) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * c * (c * (c * 6 - 15) + 10);
};

/** Rises from 0 to 1 at `from`, holds, and returns to 0 at `to`. */
const bump = (t, from, to, ease) => smooth((t - from) / ease) * smooth((to - t) / ease);

/** `cycles` must be a whole number to keep the loop seamless. */
const wave = (t, cycles, phase = 0) => Math.sin((t / LOOP) * TAU * cycles + phase);

const press = (t, cycles, phase) => {
  const w = Math.max(0, wave(t, cycles, phase));
  return w * w * w;
};

const FINGER_CYCLES = [
  [41, 53, 47, 37],
  [43, 59, 49, 39],
];

export function samplePose(time) {
  const t = ((time % LOOP) + LOOP) % LOOP;

  let blink = 0;
  for (const start of BLINKS) {
    const x = (t - start) / BLINK_LENGTH;
    if (x > 0 && x < 1) blink = Math.max(blink, Math.sin(x * Math.PI) ** 0.8);
  }

  const toViewer = bump(t, 7.6, 11.2, 0.95);
  const toIcons = bump(t, 16.6, 19.2, 0.9);
  const away = Math.max(toViewer, toIcons);
  const typing = 1 - 0.8 * away;

  const hand = (side) => ({
    lift: typing * (0.02 * wave(t, 17 + side * 2, side) + 0.012 * wave(t, 31, side * 2)),
    slide: typing * 0.035 * wave(t, 7 + side * 2, side * 1.7),
    fingers: FINGER_CYCLES[side].map((c, i) => typing * press(t, c, i * 1.9 + side)),
    thumb: typing * press(t, 13 + side, 2.4),
  });

  return {
    breath: wave(t, 6),
    sway: wave(t, 2, 0.6),
    blink,
    headYaw: 0.03 * wave(t, 3) + 0.5 * toViewer + 0.2 * toIcons,
    headPitch: 0.02 * wave(t, 5, 1) - 0.13 * toViewer - 0.24 * toIcons,
    headRoll: 0.018 * wave(t, 2) + 0.05 * toViewer,
    gazeX: 0.09 * wave(t, 9) * (1 - away) + 0.08 * away,
    gazeY: 0.05 * wave(t, 4) * (1 - away),
    smile: toViewer,
    hands: [hand(0), hand(1)],
  };
}

/** Frame-rate independent easing towards a target. */
export const damp = (current, target, lambda, delta) =>
  target + (current - target) * Math.exp(-lambda * delta);

/** Camera distance that keeps a width x height region in view at any aspect. */
export function fitDistance(aspect, { width, height, fov }) {
  const half = Math.tan((fov * Math.PI) / 360);
  return Math.max(height / (2 * half), width / (2 * half * Math.max(aspect, 0.1)));
}
