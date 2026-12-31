# 3D developer workspace: design (approved 2026-12-31)

**Intent.** Replace the hero's wireframe shape with a premium 3D developer at work, so visitors remember the portfolio. It must not hurt the readability of the hero text or performance on average laptops.

**Approaches considered**
1. *Character built in code* (chosen): small, licence-free, needs no outside asset. The face is stylised, not cartoon-realistic.
2. *Rigged GLB model*: more detailed face, but needs a licensed file and a heavier download. The character stays a separate module so this can be swapped in later.
3. *Spline*: ruled out; scenes can't be authored from this environment. *GSAP*: not needed, the render loop drives all motion.

**Design**
- Text left, scene right on a transparent background. On phones the scene sits below the text at full opacity.
- Developer in a black hoodie, three-quarter view, ergonomic chair, both hands typing; breathing, blinking, occasional glances.
- Slim dark desk, laptop with softly scrolling code; soft key light, restrained blue and purple rims, soft shadows, faint desk reflections.
- Nine solid logos (Java, Python, React, JavaScript, Node.js, AWS, Docker, MongoDB, GitHub) in a loose arc at varied depth. They drift and sway; hover eases one forward, brightens it and shows its name. Phones show fewer.
- Slight smoothed mouse parallax replaces auto-rotation.
- Lazy loaded after the text, paused off-screen, reduced detail on weaker devices, still pose for reduced motion, image fallback without WebGL.
- Deliverables: React component wired into the hero, animated GLB export, integration guide.

**Limits.** Under 120k triangles. No runtime network requests for 3D assets. No new runtime dependencies.

**Changes made while building**
- The character is a stylised likeness based on a reference photo Sajid supplied (hair, brows, goatee, skin tone). The photo is not in the repo.
- Reflections come from direct light highlights. A reflection map was tried and removed because it blocked page load for about 0.7s on integrated graphics.
