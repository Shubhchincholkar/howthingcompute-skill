# Flat Vector Explainer Plugin (v2.0.0)

An Antigravity plugin and skill bundle for producing narrated **flat-vector 2D** and **hybrid 2D + 3D exploded-view** explainer videos (vertical **9:16** Shorts/Reels or horizontal **16:9** YouTube videos) fully in code — zero paid APIs, zero npm installs required.

## Two Modes

1. **Classic 2D Mode (`"mode": "2D"`, default):** Sharp flat-2D vector Canvas graphics with punch-in cuts, alternating cream (`#F4F1EA`) and x-ray navy (`#0E1A2B`) backgrounds. 100% backward compatible with all existing 2D projects.
2. **Hybrid 3D Exploded-View Mode (`"mode": "HYBRID_3D_EXPLODED_VIEW"`):** Combines the exact same flat-vector palette, bold `#1A1A1E` ink outlines, captions, and HowThingsCompute branding with locally bundled **Three.js** (`template/vendor/three.module.js`), **3-step toon shading**, reusable **exploded-view hardware models**, **signal pulse flows**, and **continuous single-take `CatmullRomCurve3` camera journeys**.

## Reusable 3D Device Library (`src/core/hybrid3d/devices.js`)

`createDesk3D` · `createMouse3D` · `createMonitor3D` · `createPCTower3D` (with Motherboard, USB Ctrl, CPU, RAM, GPU) · `createCPU3D` · `createRAM3D` · `createSSD3D` · `createSmartphone3D` · `createKeyboard3D` · `createRouter3D` · `createUSBConnector3D`

## Invoke

Type `/flat-vector-explainer` followed by your topic or script, optional orientation (`9:16` or `16:9`), sections, and optionally request a **3D exploded view** or **continuous camera journey**.

## Local Dependencies Expected on Windows

- Node.js 22+
- FFmpeg + FFprobe on `PATH`
- Chrome or Microsoft Edge
- Python venv at `%USERPROFILE%\.faceless-shorts\venv\Scripts\python.exe` with `kokoro-onnx`, `faster-whisper`, `numpy`, and `scipy`
