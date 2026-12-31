# Developer Workspace Implementation Plan

**Goal:** Ship the approved 3D workspace in the hero.
**Architecture:** Plain Three.js factories build each object and a pure, looping motion function poses them. React Three Fiber hosts them; the GLB exporter reuses the same code.
**Spec:** `docs/superpowers/specs/2026-12-31-developer-workspace-design.md`

- [x] **1. Motion** `workspace/motion.js`: `samplePose(t)`, `damp`, `fitDistance(aspect)`. Tests: seamless loop, bounded, no jumps, lids close and reopen.
- [x] **2. Objects** `geometry.js`, `developer.js`, `furniture.js`, `icons.js`. Tests: triangle budget, nine named icons, finite geometry, hands stay over the keyboard.
- [x] **3. Scene** `WorkspaceScene.jsx`, `WorkspaceCanvas.jsx`: lights, parallax, hover, quality, visibility, reduced motion, fallback.
- [x] **4. Hero layout**: readable at phone, tablet and desktop sizes.
- [x] **5. Export and guide**: `npm run export:workspace`, `docs/developer-workspace.md`.

**Review focus:** no WebGL; reduced motion; scrolling by touch over the scene; short or narrow windows; pointer leaving the page.
