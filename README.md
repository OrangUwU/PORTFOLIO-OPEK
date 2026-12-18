# OPEK // SPATIAL MONOLITH v3.0 PRODUCTION

Continuous full-viewport 3D spatial web experience crafted by **Achmad Taufiqur Rachman (Taufiq // Opek)** in Next.js, React Three Fiber, Three.js, GLSL, `@react-three/postprocessing`, GSAP ScrollTrigger, and Lenis.

## v3.0 Production Features

- **Free-Orbit `[INSPECT 3D]` Mode (`O`)**: Smoothly detaches from the `CatmullRomCurve3` flight spline into damped `OrbitControls` around the active chamber's focal point; scrolling or clicking `[RESUME ORBIT]` smoothly slerps/lerps back onto the spline with zero snap jumps.
- **Projected 3D-to-2D SVG Leader Lines & Interactive 3D Hotspots**: Zero-re-render `useFrame` projection bridge anchoring razor-sharp SVG leader lines directly to the moving Plasma Core, Vernier Ring, clickable orbiting CAD satellites, and 4 interactive Mt. Ijen geographic pins (`PALTUDING BASECAMP`, `BLUE FIRE SECTOR`, `CRATER RIM — 2,386M`, `SMART-NODE HUB`) with quick camera fly-to presets (`CALDERA`, `CRATER DIVE`, `DVRP ROUTE`).
- **Live 3-Palette Material & Shader Theme Switcher**: Instant real-time lighting, `<Lightformer>`, GLSL shader, PostFX, and CSS custom property switching across **`OBSIDIAN GOLD`**, **`BLUE FIRE`**, and **`ARCTIC TITANIUM`** light mode.
- **Custom Hardware Magnetic Reticle Cursor**: Desktop-only GSAP `quickTo` crosshair reticle morphing into contextual pill badges (`[INSPECT]`, `[OPEN ↗]`, `[DRAG 360°]`, `[WARP]`, `[CMD+K]`).
- **Artifacts Gallery Controls & Dossier v3**: Manual `Prev / Next` controls + pointer drag-to-rotate on the 4-slab helix, front-facing hover lock, inline animated SVG **System Architecture Flowcharts**, and `Prev / Next` project switching inside the slide-over dossier.
- **Live Real-World Telemetry APIs & Dynamic SEO**:
  - `/api/github` (`revalidate = 3600`) live `@OrangUwU` public repos, stars & top languages
  - `/api/weather` (`revalidate = 900`) live Open-Meteo Banyuwangi & Kawah Ijen temperature, wind, and humidity
  - Dynamic `opengraph-image.tsx`, `sitemap.ts`, `robots.ts`, and JSON-LD `Person` schema
- **Spatial Command Palette (`Cmd+K` / `Ctrl+K`)**: Instant keyboard launcher for chambers, dossiers, themes, hardware modes, and operator CLI commands (`whoami`, `ijen`, `awards`, `copy email`).

## Keyboard Shortcuts

- `Cmd+K` / `Ctrl+K` — Open Spatial Command Palette
- `O` — Toggle Free-Orbit `[INSPECT 3D]` mode
- `W` — Toggle `[SOLID / CAD WIREFRAME]` mode
- `M` — Toggle Procedural Web Audio Soundscape
- `1`–`5` — Smooth camera warp to Chamber 01–05
- `←` / `→` — Step between dossiers when drawer is open
- `Esc` — Close palette, dossier, or exit inspect mode

## Development & Build

```bash
npm install
npm run dev
npm run typecheck
npm run build
```
