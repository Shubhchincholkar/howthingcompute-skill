# Flat Vector Explainer — Visual & Engine Style Guide (v2.1 Updated)

A sharp, modern flat-vector explainer system supporting **Classic 2D** and **Hybrid 2D + 3D Exploded-View (`HYBRID_3D_EXPLODED_VIEW`)** modes in both **9:16 vertical Shorts** (`1080×1920`) and **16:9 horizontal YouTube videos** (`1920×1080`).

---

## 1. Visual Rules (Style Lock — Both 2D & 3D)

- **Flat-vector aesthetic only:** Zero photorealistic PBR textures, zero metallic glare, zero dark gaming-trailer lighting, zero soft drop-shadow blur. Depth comes from flat tonal fills (2D) or a **3-step bright `MeshToonMaterial` ramp + crisp `#1A1A1E` `EdgesGeometry` / inverted-hull (`addHull`) outlines** (3D).
- **No unnecessary scene cuts in continuous 3D mode:** Move the camera along `CatmullRomCurve3` trajectories, smoothly fade occluding outer panels/shells, and explode internal layers to reveal the next stage.
- **Mascot-free by default** for HowThingsCompute tech explainers.

---

## 2. Two Approved Background Palettes

### A. Classic Light Palette *(dark/colorful hardware: mouse, PC, CPU, dark phone)*
- Cream studio ground: `#F4F1EA` · Desk floor shade: `#E4DCCB`
- Bright blueprint sky: `#CFE8F6`
- Blueprint navy (x-ray / inside PC / CPU): `#1B3E61` (3D) / `#0E1A2B` (2D `K.xray`)

### B. High-Contrast Palette *(REQUIRED for white/light hardware: earbuds, AirPods, white phones, white speakers)*
- **Studio scenes:** `#5DA6CE` bright sky-teal (studio platform rim `#1B3E61`, top cap `#E7F3FA`, accent rings `#4FD1E8` + `#FFD43B`)
- **Exploded internals / cutaways:** `#1F4D78` crisp blueprint blue
- **Radio waves / driver / energy:** `#153657` deep blueprint navy
- **Light/white shell tint:** `#E6EDF5` (hero) / `#D7E1EC` (twin/secondary) with **bold `addHull(..., 1.04–1.075, 0x1A1A1E)`**

### Core Brand Accents (All Modes)
- Tech cyan: `#4FD1E8` (bright core `#A8F3FF`, saturated tip cyan `#26C2E3`)
- Primary highlight / caption keyword yellow: `#FFD43B`
- Warm orange / coil accent: `#FF8C42` / `#F59F00`
- PCB vibrant flat green: `#3E9E63` / light `#5BAE6A` / dark `#2B7347`
- Coral-red / magnet N / GPU accent: `#E04F5F` / `#D62839`
- Royal blue: `#3A7BD5` / `#1E5080`
- Ink outline & typography: `#1A1A1E` and `#FFFFFF`

---

## 3. Aspect Ratios, Safe Zones & 9:16 Camera Tip

| Mode | Canvas (`W × H`) | Safe Visual Action Zone | Caption Center & Size | Floating Pill Ceiling |
|---|---|---|---|---|
| **Vertical (`9:16`)** | `1080 × 1920` | `x: 90..990`, `y: 220..1185` | `x = 540`, `y = 1400`, `150 px`, `maxW = 900` | `y <= 1185` |
| **Horizontal (`16:9`)** | `1920 × 1080` | `x: 160..1760`, `y: 120..785` | `x = 960`, `y = 930`, `112 px`, `maxW = 1560` | `y <= 785` |

- **9:16 Horizontal FOV Rule:** Vertical `fov = 42–46°` only yields `~24–28°` horizontal FOV. Pull wide establishing / multi-device shots back (`z ≈ 9.5–12.5`) and keep exploded offsets compact so nothing clips off the left/right edges or falls behind captions (`y = 1400`).

---

## 4. Captions & Branding

- Identical across **2D** and **3D** modes:
  - `Inter Black` (`900`), uppercase `1–3` words per chunk, thick `#1A1A1E` ink stroke + offset shadow, **exactly one `*WORD`** highlighted in `#FFD43B` yellow.
  - Projected 3D floating pills (`drawFloatingPill`) share the exact `Inter Black` typography, `#1A1A1E` border, and hard flat offset shadow.
  - Ending HowThingsCompute brand header sits cleanly at `y ≈ 295` (`9:16`) / `y ≈ 145` (`16:9`).

---

## 5. Zero-Artifact 3D Engineering Rules

1. **Permanent `transparent: true`:** Any material whose opacity animates keeps `transparent = true` permanently and gates `depthWrite = opacity > 0.45`.
2. **Fade Hulls & Edges Together:** Always use `setGroupOpacity(obj, alpha)` from `materials.js`.
3. **`roundBoxGeo` Bevel Clearance:** `ExtrudeGeometry` adds `bevel` on both sides — place flat surface planes (screens, badges, glows) at `>= depth/2 + bevel + 0.008`.
4. **Deterministic Pure Rendering:** Zero `Math.random()` or frame-delta accumulation; always seek cleanly from `t`.
5. **Exact Timing:** Use `T.dur` (never bare `T`) and wrap `Wd()` in `wSafe()`.
6. **Transparent Compositing:** Pass `{ alpha: true }` to `Hybrid3DEngine` when layering 3D directly over 2D Canvas backgrounds.
7. **Resource Hygiene:** Reuse cached `roundBoxGeo(..., true)` and call `engine.dispose()`.

---

## 6. Built-in Libraries

- **2D (`kit.js`):** `phone`, `chatBG`, `bubble`, `lockIcon`, `envelope`, `serverRack`, `globe`, `eye`, `keyIcon`, `signalWaves`, `wifi`, `cell`, `pill`, `tag`, `redX`, `arrow`, `warning`, `burst`, `speedLines`, `shockLines`, `stopwatch`, `calendar`, `xray`, `room`.
- **3D (`hybrid3d/devices.js`):** `createDesk3D`, `createMouse3D`, `createMonitor3D`, `createPCTower3D`, `createCPU3D`, `createRAM3D`, `createSSD3D`, `createSmartphone3D`, `createKeyboard3D`, `createRouter3D`, `createUSBConnector3D`.
- **Procedural SFX (`tools/mix.py`):** `whoosh` · `slide` · `pop` · `plop` · `gulp` · `boing` · `bubbles` · `sizzle` · `sparkle` · `thud` · `slam` · `tock` · `zip` · `alarm` · `inhale` · `heartbeat`.
