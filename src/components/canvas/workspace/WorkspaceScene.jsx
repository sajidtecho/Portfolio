import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Html, Lightformer } from "@react-three/drei";
import { createDeveloper } from "./developer.js";
import { createChair, createDesk, createFloor, createLaptop } from "./furniture.js";
import { createIcon, ICONS } from "./icons.js";
import { disposeTree, group } from "./geometry.js";
import { damp, fitDistance, LOOP, samplePose, STILL_TIME } from "./motion.js";

const FOV = 26;
const REGION = { width: 2.36, height: 2.36, fov: FOV };
const CENTRE = [0, 1.0, 0];
const FACING = -1.12; // turns him towards the hero text while keeping his face visible

function useObject(create) {
  const object = useMemo(() => create(), [create]);
  useEffect(() => () => disposeTree(object.root), [object]);
  return object;
}

const createSet = () => {
  const developer = createDeveloper();
  const laptop = createLaptop();
  const root = group("Workspace", null, [developer.root, laptop.root, createDesk(), createChair(), createFloor()]);
  return {
    root,
    pose(t) {
      developer.pose(samplePose(t));
      if (laptop.code) laptop.code.offset.y = -t / LOOP; // one full page per loop
    },
  };
};

function Workspace({ still }) {
  const set = useObject(createSet);
  const time = useRef(STILL_TIME);
  useFrame((_, delta) => {
    if (!still) time.current += Math.min(delta, 0.05);
    set.pose(time.current);
  });
  return <primitive object={set.root} rotation-y={FACING} scale={1.1} />;
}

function Icon({ def, index, still, interactive }) {
  const create = useMemo(() => () => createIcon(def, index), [def, index]);
  const icon = useObject(create);
  const [hovered, setHovered] = useState(false);
  const state = useRef({ t: STILL_TIME, hover: 0 });
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => invalidate(), [hovered, invalidate]);

  useFrame((_, delta) => {
    const s = state.current;
    const dt = Math.min(delta, 0.05);
    const target = hovered ? 1 : 0;
    s.hover = still ? target : damp(s.hover, target, 7, dt);
    // Drift slows down while hovered, so the logo settles under the pointer
    if (!still) s.t += dt * (1 - 0.85 * s.hover);
    icon.pose(s.t, LOOP, s.hover);
  });

  return (
    <primitive object={icon.root}>
      {interactive && (
        <mesh onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }} onPointerOut={() => setHovered(false)}>
          <sphereGeometry args={[def.size * 0.68, 10, 8]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      )}
      {hovered && (
        <Html center position={[0, -def.size * 0.86, 0]} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <span className="block whitespace-nowrap rounded-full border border-white/15 bg-black/80 px-3 py-1 text-xs font-medium text-white">
            {def.label}
          </span>
        </Html>
      )}
    </primitive>
  );
}

/** Fits the scene to any canvas shape and adds smoothed mouse parallax. */
function CameraRig({ still }) {
  const pointer = useRef({ x: 0, y: 0 });
  const eased = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (still || !window.matchMedia("(pointer: fine)").matches) return;
    const move = (e) => {
      pointer.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 };
    };
    const leave = () => { pointer.current = { x: 0, y: 0 }; };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [still]);

  useFrame(({ camera, size }, delta) => {
    const e = eased.current;
    const dt = Math.min(delta, 0.05);
    e.x = damp(e.x, pointer.current.x, 3, dt);
    e.y = damp(e.y, pointer.current.y, 3, dt);
    const distance = fitDistance(size.width / size.height, REGION);
    const yaw = 0.1 * e.x;
    const pitch = 0.2 - 0.05 * e.y;
    camera.position.set(
      CENTRE[0] + Math.sin(yaw) * Math.cos(pitch) * distance,
      CENTRE[1] + Math.sin(pitch) * distance,
      CENTRE[2] + Math.cos(yaw) * Math.cos(pitch) * distance);
    camera.lookAt(...CENTRE);
  });
  return null;
}

const Lights = ({ shadows }) => (
  <>
    <hemisphereLight args={["#cdd3ff", "#2a2440", 1.5]} />
    <directionalLight
      position={[-1.6, 3.2, 3]} intensity={3.2} color="#fff1e4" castShadow={shadows}
      shadow-mapSize={[1024, 1024]} shadow-bias={-0.0008} shadow-normalBias={0.02} shadow-radius={5}
    >
      <orthographicCamera attach="shadow-camera" args={[-1.3, 1.3, 1.5, -1.3, 0.5, 8]} />
    </directionalLight>
    {/* Restrained rims lift the black hoodie off the dark page */}
    <directionalLight position={[3, 2.4, -2.6]} intensity={3} color="#8b5cf6" />
    <directionalLight position={[-3, 2, -2.4]} intensity={2.2} color="#4f8dff" />
    {/* Screen glow */}
    <pointLight position={[-0.3, 1.05, 0.2]} intensity={0.1} distance={1.3} color="#9db4ff" />
    <Environment resolution={64} frames={1} environmentIntensity={0.9}>
      <Lightformer form="rect" intensity={2.2} position={[-3, 4, 3]} scale={[4, 3, 1]} color="#fff4ea" />
      <Lightformer form="rect" intensity={1.6} position={[4, 2, -2]} scale={[2, 4, 1]} color="#8b6cf6" />
      <Lightformer form="rect" intensity={1.4} position={[-4, 2, -3]} scale={[2, 4, 1]} color="#5b8cff" />
    </Environment>
  </>
);

const WorkspaceScene = ({ still, compact, shadows, interactive }) => (
  <>
    <CameraRig still={still} />
    <Lights shadows={shadows} />
    <Workspace still={still} />
    {ICONS.map((def, i) => (!compact || def.compact) && (
      <Icon key={def.id} def={def} index={i} still={still} interactive={interactive} />
    ))}
  </>
);

export { FOV };
export default WorkspaceScene;
