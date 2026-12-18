# OPEK // SPATIAL MONOLITH

Continuous full-viewport 3D spatial web experience crafted by **Achmad Taufiqur Rachman (Taufiq // Opek)** in Next.js, React Three Fiber, Three.js, GLSL, `@react-three/postprocessing`, GSAP ScrollTrigger, and Lenis.

## Aesthetic & Architecture — Obsidian & Solar Gold Spatial Monolith

- **Palette**: Deep Obsidian Void (`#070709`), Liquid Chrome (`#E8E6E1`), Solar Amber / International Orange (`#FF4D00`), and Champagne Gold (`#D4AF37`).
- **Continuous 5-Chamber `CatmullRomCurve3` Camera Flight** driven frame-accurately by **Lenis** + **GSAP `ScrollTrigger` (`scrub: 0.8`)**:
  1. **Chamber 01 (`0% – 20%`) — Monolith Genesis**: 4-layer refractive gyroscopic monolith (`MeshTransmissionMaterial` with `ior={1.55}`, `chromaticAberration={0.06}`, `thickness={1.5}`) & splitting 3D perspective hero typography.
  2. **Chamber 02 (`20% – 42%`) — Optical Dissection**: 110° camera spiral as the monolith radially explodes into 12 floating CAD components linked by glowing `#FF4D00` laser telemetry beams alongside floating obsidian-glass operator credentials & honors.
  3. **Chamber 03 (`42% – 68%`) — Mt. Ijen 3D Caldera Twin**: Real-time procedural GLSL `2,386m ASL` caldera terrain with anti-aliased contour lines, turquoise acid crater lake shader, and animated 3D spline arcs for **IJEN-CARE** and **Smart-Node Logistics** (`waste.ijencare.my.id`).
  4. **Chamber 04 (`68% – 88%`) — Architectural Artifacts Gallery**: Rotating circular helix of 4 interactive holographic glass monolith portals with custom GLSL refraction ripple shader, spring hover tilt, FM bell chimes, and slide-over architectural dossiers.
  5. **Chamber 05 (`88% – 100%`) — Signal Beacon**: Zenith astrolabe beacon with expanding GLSL golden/solar radar waves, direct social/portfolio portals (`@OrangUwU`, `@okayopek`, `portfolioopek.vercel.app`), and `[REPLAY ORBIT ↑]`.
- **Post-Processing & Interactive Physics**: High-threshold `Bloom` (`luminanceThreshold={0.85}`, `intensity={0.45}`), velocity-coupled dynamic `ChromaticAberration`, `Noise` film grain, `Vignette`, silky 3D Catmull-Rom cursor ribbon trail, and 1,200+ instanced micro-prisms with pointer force-field repulsion.
- **Procedural Web Audio Soundscape**: Zero external audio files — ambient obsidian sub-bass drone modulated by scroll velocity, FM bell hover chimes, and low-pass hydraulic chamber sweeps.

## Keyboard Shortcuts

- `W` — Toggle `[SOLID / CAD WIREFRAME]` mode across all 5 chambers
- `M` — Toggle Procedural Web Audio Soundscape (`[AUDIO: ON / OFF]`)
- `1`–`5` — Smooth camera warp to Chamber 01–05
- `Esc` — Close open architectural dossier

## Development & Production Build

```bash
npm install
npm run dev
npm run typecheck
npm run build
```
