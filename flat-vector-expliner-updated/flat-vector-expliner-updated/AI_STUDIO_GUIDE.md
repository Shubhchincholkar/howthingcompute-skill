# How to Use This Folder in Google AI Studio

This folder (`flat-vector-expliner-updated`) is a complete, self-contained snapshot of our **HowThingsCompute Flat Vector Explainer v2.1** system (Classic `2D` + High-Contrast `HYBRID_3D_EXPLODED_VIEW`).

## Quickest Upload Set for Google AI Studio
1. **Paste into System Instructions:** Copy all of `SKILL.md` and `STYLE.md` (or upload them).
2. **Attach the 5 core Hybrid 3D engine files** (from `template\src\core\hybrid3d\`):
   - `materials.js`
   - `camera3d.js`
   - `exploded.js`
   - `engine3d.js`
   - `devices.js`
3. **Attach 1–2 visual reference strips** (from `reference-scenes\` — tiny JPEGs for instant style lock!):
   - `reference-scenes\wireless-earbuds-3d\spotcheck.jpg` *(High-contrast sky-teal & blueprint style)*
   - `reference-scenes\touchscreen-3d\spotcheck.jpg` *(Exploded layers + heatmap + reticles)*
   - `reference-scenes\mouse-click-3d\spotcheck.jpg` *(Desktop continuous camera journey)*
4. **Optional (for exact scene code patterns):** Attach `reference-scenes\wireless-earbuds-3d\earbuds.js` and `shots.js`.
5. **Optional reference MP4s on your PC:**
   - `C:\Users\rushi\.gemini\antigravity\scratch\howthingscompute-wireless-earbuds-3d\renders\how-wireless-earbuds-work-3d.mp4` (`33.4 MB`)
   - `C:\Users\rushi\.gemini\antigravity\scratch\howthingscompute-touchscreen-3d\renders\how-touchscreens-work-3d-share.mp4` (`24.7 MB`)
   - `C:\Users\rushi\.gemini\antigravity\scratch\howthingscompute-mouse-click-3d\renders\what-happens-when-you-click-a-mouse.mp4` (`16.4 MB`)
   - `C:\Users\rushi\.gemini\antigravity\scratch\fve-hybrid-3d-demo\renders\hybrid-3d-mouse-demo.mp4` (`5.1 MB`)
   - `C:\Users\rushi\faceless-shorts\whatsapp-send\renders\whatsapp-send.mp4` (`6.1 MB` — Classic 2D)
   - `C:\Users\rushi\faceless-shorts\tap-card-nfc\renders\tap-card-nfc.mp4` (`14.6 MB` — Classic 2D)

## Recommended Reply Format in AI Studio
Ask AI Studio to build **BOTH**:
- An **interactive live browser preview** (play/pause, timeline scrubber, shot selector, muteable captions).
- Clean drop-in files matching our local pipeline:
  - `src/scene3d/<topic>.js`
  - `src/shots.js` (using `L(i)`, `wSafe()`, `T.dur`, `Hybrid3DEngine`, `CameraRig3D`, `ExplodedObject`)
  - `script.json` (`mode: "HYBRID_3D_EXPLODED_VIEW"`, `continuousJourney: true`, `aspect: "9:16"`)

Once AI Studio finishes, drop those 3 files into a copy of `template\` inside `C:\Users\rushi\.gemini\antigravity\scratch\<new-project>\` and run our normal `voice.py` → `words.py` → `capture.mjs check` → `cues` → `mix.py` → QA → `capture.mjs video` pipeline!
