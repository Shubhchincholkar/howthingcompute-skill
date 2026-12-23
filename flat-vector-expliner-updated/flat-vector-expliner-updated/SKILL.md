---
name: flat-vector-expliner-updated
description: >-
  Updated self-contained package of the HowThingsCompute Flat Vector Explainer v2.1 system (Classic 2D + High-Contrast HYBRID_3D_EXPLODED_VIEW) for Antigravity and Google AI Studio. Includes locally bundled Three.js, continuous Catmull-Rom camera rig, 11 reusable 3D devices, high-contrast sky-teal/blueprint palette upgrades for light/white hardware, real production reference scenes (wireless earbuds, touchscreen, mouse click), Kokoro/Whisper audio pipeline, and visual spot-check strips.
---

# Flat Vector Explainer — Updated (v2.1 · 2D + High-Contrast Hybrid 3D)

Create complete, publication-ready **flat-vector 2D** and **hybrid 2D + 3D exploded-view explainer videos** entirely in code (`HTML5 Canvas 2D` + locally bundled `Three.js` + headless Chrome/Edge + `ffmpeg` + local `Kokoro-82M` TTS + local `Whisper small.en` word alignment + `numpy/scipy` sound design). Zero paid APIs, zero npm installs required.

Read [STYLE.md](./STYLE.md) and [AI_STUDIO_GUIDE.md](./AI_STUDIO_GUIDE.md) before authoring scenes.

---

## 1. Mode Selection: Classic 2D vs `HYBRID_3D_EXPLODED_VIEW`

| Mode (`script.json` `"mode"`) | Best For | Editing Style |
|---|---|---|
| **`"2D"`** *(default, zero WebGL overhead)* | News, economics, cybersecurity concepts, charts, comparisons, timelines, abstract flows | Multi-shot punch-in cuts alternating `#F4F1EA` cream and `#0E1A2B` x-ray navy |
| **`"HYBRID_3D_EXPLODED_VIEW"`** | Hardware teardowns & physical mechanisms (*earbuds, touchscreen, mouse click, CPU, SSD, phone, router, keyboard, PC*) | Continuous single-take camera journey (`"continuousJourney": true`) **or** multi-shot mix of 2D & 3D |

---

## 2. Updated v2.1 Upgrades (Lessons Learned From Live Production!)

1. **High-Contrast Background Preset (CRITICAL for white/light devices like earbuds!):**
   - Never place white/platinum hardware on cream (`#F4F1EA`) or pale sky (`#CFE8F6`).
   - Switch to the high-contrast trio:
     - **Studio scenes:** `#5DA6CE` (bright sky-teal, grounded with `#1B3E61` platform rim + `#E7F3FA` top cap + `#4FD1E8`/`#FFD43B` rings)
     - **Exploded internals / cutaways:** `#1F4D78` (crisp blueprint blue)
     - **Radio waves / speaker / energy scenes:** `#153657` (deep blueprint navy)
   - Use **platinum `#E6EDF5` / `#D7E1EC`** for white device shells so toon shading reads cleanly.
2. **Bold Silhouette Hull Outlines (`addHull`):**
   - Curved spheres, stems, ear tips, diaphragms, and organic shapes need `addHull(mesh, 1.04–1.075, PAL.ink, 1)` (with `edges: false` on the curved mesh itself) so outlines stay super clean like a true 2D vector cartoon — no messy triangle creases!
   - Keep seam accent bands along the outer equator so they never cross vent slots or logos.
3. **`ExtrudeGeometry` Bevel Clearance Math (`roundBoxGeo`):**
   - `roundBoxGeo(w, h, d, r, bevel)` adds `bevel` on **both** faces. Any flat screen plane, chip label, or glow ring sitting on a slab must be placed at `>= depth/2 + bevel + 0.008` so there is zero z-fighting or occlusion.
4. **Exact Timing Export Safety (`T.dur` & `wSafe`):**
   - `T` from `./core/timing.js` is an **object** `{ dur, lines, words }` — ALWAYS pass **`T.dur`** (never bare `T`) for the final camera waypoint or outro cue.
   - Wrap spoken word anchors in `const wSafe = (w, i, fb) => { try { return Wd(w, i); } catch { return fb; } };` so scenes still preview cleanly before Whisper runs.
5. **Correct Module Import Paths:**
   - Import `setGroupOpacity`, `addHull`, `toonMat`, `flatMat`, `makeMesh`, `roundBoxGeo`, `labelCanvasTex` from **`./core/hybrid3d/materials.js`**.
   - Import `ExplodedObject`, `SignalFlow3D` from **`./core/hybrid3d/exploded.js`**.
   - Import `Hybrid3DEngine`, `PAL`, `smoothstep`, `easeInOutCubic`, `lerp`, `clamp01` from **`./core/hybrid3d/engine3d.js`**.
   - Import `CameraRig3D` from **`./core/hybrid3d/camera3d.js`**.
6. **9:16 Vertical FOV Calibration:**
   - Vertical `fov = 42–46°` only gives `~24–28°` horizontal FOV in `1080×1920`. Keep exploded horizontal offsets compact and pull establishing/multi-device shots back to **`z ≈ 9.5–12.5`**.
7. **Caption Rule:**
   - `Inter Black` (`900`), uppercase `1–3` words per chunk, thick `#1A1A1E` stroke, **one `*WORD`** in `#FFD43B` yellow, anchored at `y = 1400` (`9:16`) or `y = 930` (`16:9`). Keep all floating pill labels `y <= 1185` (`9:16`) or `y <= 785` (`16:9`).

---

## 3. Core Engine Architecture (`template/src/core/hybrid3d/`)

- **`engine3d.js` (`Hybrid3DEngine`)**: Single reusable `WebGLRenderer` (`NoToneMapping`, `SRGBColorSpace`, `preserveDrawingBuffer: true`, optional `alpha: true` transparent compositing over 2D shots), bright 3-point flat lighting, blueprint grid, `setBackgroundBlend()`, `project()`, `renderTo()`, `drawFloatingPill()`, `drawTopSeriesTag()`, `drawBrandHeader()`, `dispose()`.
- **`camera3d.js` (`CameraRig3D`)**: Continuous `CatmullRomCurve3` spline camera with smooth easing (`'transit'`, `'flythrough'`, `'macro'`, `'dolly'`, `'track'`, `'linear'`, `'settle'`, `'pullback'`), `presetMove()` (`'orbit'`, `'topdown'`, `'isometric'`, etc.), named/Object3D/dynamic targets, FOV ramps, and deterministic `smoothNoise1D` breathing.
- **`exploded.js` (`ExplodedObject`, `SignalFlow3D`)**: Staggered layer disassembly/reassembly (`.setExplode`), `.highlight()`, `.setPartOpacity()`, `.setSpin()`, `.collectLabels()`, plus curved animated pulse tubes.
- **`materials.js`**: `PAL` colors, 3-step toon ramp, `toonMat`, `flatMat`, `addEdges`, `addHull`, `makeMesh`, `roundBoxGeo` (cached), `setGroupOpacity`, `labelCanvasTex`, `makePulseNode`, `disposeObject3D`.
- **`devices.js` (11 Reusable Factories)**: `createDesk3D`, `createMouse3D`, `createCPU3D`, `createMonitor3D`, `createRAM3D`, `createSSD3D`, `createSmartphone3D`, `createKeyboard3D`, `createRouter3D`, `createUSBConnector3D`, `createPCTower3D`.

---

## 4. Reference Production Scenes Included (`reference-scenes/`)

Study these verified, rendered projects right inside this folder:
- **`wireless-earbuds-3d/`** — Latest high-contrast sky-teal/blueprint palette, bold `addHull` earbud shells, exploded battery/antenna/PCB/BT-DAC/dynamic speaker driver, stylized ear + cochlea cutaway, `spotcheck.jpg`, `cover_frame.jpg`.
- **`touchscreen-3d/`** — 5-layer aligned exploded smartphone (`GLASS`, `7×11 TX/RX SENSOR GRID`, live `CanvasTexture` display, `TOUCH IC`, chassis), subtle electric-field arcs bending under conductive finger, 3D Gaussian `ΔC` heatmap, projected `X/Y` & dual-finger `T1/T2` reticles.
- **`mouse-click-3d/`** — Full desktop continuous fly-through (`Mouse → PCB → USB Cable → PC Interior → Motherboard → CPU → Display`) with cutaway side panel and animated button ripple.

---

## 5. Build, Voice, QA & Render Pipeline (Local Windows)

1. Copy `./template/` to `C:\Users\rushi\.gemini\antigravity\scratch\<project-slug>\`.
2. Write `script.json` (`"mode": "HYBRID_3D_EXPLODED_VIEW"`, `"continuousJourney": true`, `"aspect": "9:16"`).
3. Run Kokoro TTS + Whisper alignment with `C:\Users\rushi\.faceless-shorts\venv\Scripts\python.exe`:
   - `& $py scripts/voice.py .`
   - `& $py scripts/words.py .`
4. Author `src/scene3d/<topic>.js` + `src/shots.js` anchored to `L(i)`, `wSafe()`, and `T.dur`.
5. Validate & mix:
   - `node tools/capture.mjs check` (must print `CHECK OK`)
   - `node tools/capture.mjs cues`
   - `& $py tools/mix.py .`
6. QA & render:
   - `node tools/capture.mjs sheet review/all.jpg 0.8 8` + inspect key frames + listen to `data/mix.wav`
   - `node tools/capture.mjs video renders/<slug>.mp4`
   - Verify with `ffprobe` + `ffmpeg -af ebur128=peak=true` (`~ -14 to -15.5 LUFS`, True Peak `<= -1.0 dBFS`).
