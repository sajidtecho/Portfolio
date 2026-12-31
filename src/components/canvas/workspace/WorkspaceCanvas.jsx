import React, { Component, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { Mesh, MeshDepthMaterial, PlaneGeometry, Scene, WebGLRenderTarget } from "three";
import WorkspaceScene, { FOV } from "./WorkspaceScene";

const useMedia = (query) =>
  useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );

function hasWebGL() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Compiles shaders in the background so the first frame doesn't freeze the page. */
function Warmup({ onReady }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let active = true;
    const done = () => active && onReady();
    // Shadow maps use a depth shader that compiling the visible scene leaves out
    const target = new WebGLRenderTarget(1, 1);
    const caster = new Mesh(new PlaneGeometry(), new MeshDepthMaterial());
    const casters = new Scene().add(caster);
    const previous = gl.getRenderTarget();
    gl.setRenderTarget(target);
    const depth = gl.compileAsync(casters, camera);
    gl.setRenderTarget(previous);
    // `caster` stays alive until the first frames have drawn, so its shader is reused
    Promise.all([gl.compileAsync(scene, camera), depth]).then(done, done);
    return () => {
      active = false;
      caster.geometry.dispose();
      caster.material.dispose();
      target.dispose();
    };
  }, [gl, scene, camera, onReady]);
  return null;
}

const DESCRIPTION = "3D illustration of a developer typing on a laptop, surrounded by floating technology logos";

/**
 * Self-contained 3D workspace. Fills its parent, which must have a height.
 * `fallback` is an image URL shown when WebGL is unavailable.
 */
const WorkspaceCanvas = ({ className = "", fallback }) => {
  const holder = useRef(null);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [markReady] = useState(() => () => setReady(true));
  const [supported] = useState(hasWebGL);
  const [low, setLow] = useState(() => (navigator.hardwareConcurrency ?? 8) <= 4);
  const still = useMedia("(prefers-reduced-motion: reduce)");
  const compact = useMedia("(max-width: 767px)");
  const interactive = useMedia("(hover: hover) and (pointer: fine)");

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "80px" });
    observer.observe(holder.current);
    return () => observer.disconnect();
  }, []);

  const image = fallback ? <img src={fallback} alt="" className="h-full w-full object-contain" /> : null;
  const light = low || compact;

  return (
    <div ref={holder} role="img" aria-label={DESCRIPTION} className={`relative h-full w-full ${className}`}>
      {supported ? (
        <SceneBoundary fallback={image}>
          <Canvas
            shadows="percentage"
            dpr={light ? [1, 1.25] : [1, 1.75]}
            frameloop={!visible || !ready ? "never" : still ? "demand" : "always"}
            camera={{ fov: FOV, near: 0.5, far: 30, position: [0, 2, 6] }}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            style={{
              opacity: ready ? 1 : 0,
              transition: still ? "none" : "opacity 900ms ease",
              pointerEvents: interactive ? "auto" : "none", // touch scrolling passes straight through
            }}
          >
            {!still && !low && <PerformanceMonitor onDecline={() => setLow(true)} />}
            <WorkspaceScene still={still} compact={compact} shadows={!low} interactive={interactive} />
            <Warmup onReady={markReady} />
          </Canvas>
        </SceneBoundary>
      ) : image}
    </div>
  );
};

export default WorkspaceCanvas;
