# 3D developer workspace

An interactive hero scene for React, built with React Three Fiber and Three.js. All models are generated in code, so the page downloads no 3D files.

## Use it

```jsx
import { lazy, Suspense } from "react";
import fallback from "../assets/workspace-fallback.webp";

const WorkspaceCanvas = lazy(() => import("./canvas/workspace/WorkspaceCanvas"));

<div className="h-[560px] w-full">
  <Suspense fallback={null}>
    <WorkspaceCanvas fallback={fallback} />
  </Suspense>
</div>
```

The parent must have a height; the camera fits itself to any shape. The background is transparent. To use it in another React project, copy `src/components/canvas/workspace/` and install `three`, `@react-three/fiber` and `@react-three/drei`. Hover labels use Tailwind classes.

## Change it

Files are in `src/components/canvas/workspace/`.

| To change | Edit |
|---|---|
| Skin, hair, hoodie, trouser and shoe colours | `LOOK` in `developer.js` |
| Hair, beard or face shape | `hairCap`, `beardAt`, `skull` in `developer.js` |
| Which logos appear, their place and size | `ICONS` in `icons.js` (`compact: true` keeps one on phones) |
| Code on the laptop | `CODE` in `furniture.js` |
| Typing, blinking and glances | `samplePose` in `motion.js` |
| Lights, camera and parallax | `WorkspaceScene.jsx` |

A new logo also needs an outline in `iconPaths.js` and a colour in `PAINT`.

To swap in a rigged character later, return `{ root, pose }` from `createDeveloper`: `root` is a Three.js object facing +Z in metres, and `pose(p)` applies the values from `samplePose`.

## Built-in behaviour

- Pauses when scrolled out of view.
- Drops shadows and resolution on devices with four or fewer CPU threads, or if the frame rate falls.
- Shows a still pose when the visitor prefers reduced motion.
- Shows the fallback image when WebGL 2 is unavailable.
- Ignores touch, so phones scroll normally over it.

## GLB export

`exports/developer-workspace.glb` holds the character, furniture, logos and a seamless 24-second animation named `Working`. The website does not load it; it is for Blender, Spline or other sites. It has no lights, and it uses Meshopt compression, which drei's `useGLTF` supports by default. For tools that don't, use the uncompressed `exports/developer-workspace.raw.glb` that the export command also creates.

```
npm run export:workspace
npm test
```

## Credits

Java and AWS outlines: [Font Awesome Free](https://fontawesome.com/license/free), CC BY 4.0. Other outlines: [Simple Icons](https://simpleicons.org), CC0. Logos are trademarks of their owners.
