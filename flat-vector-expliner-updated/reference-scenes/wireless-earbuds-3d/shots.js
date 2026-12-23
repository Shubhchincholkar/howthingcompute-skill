// How Do Wireless Earbuds Receive Music Without Wires? — HYBRID_3D_EXPLODED_VIEW (9:16, ~47.8 s).
// Built on the upgraded flat-vector-explainer v2.0 plugin (Hybrid3DEngine + CameraRig3D + ExplodedObject).
import { ctx, W, H, clamp } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import {
  Hybrid3DEngine, PAL, smoothstep, easeInOutCubic, lerp, clamp01,
} from './core/hybrid3d/engine3d.js';
import { setGroupOpacity } from './core/hybrid3d/materials.js';
import { buildWirelessEarbudsAssembly } from './scene3d/earbuds.js';

const STUDIO_BG = 0x5DA6CE;      // Rich bright sky-teal studio (makes crisp white/platinum earbuds & dark phone POP!)
const TECH_BLUE_BG = 0x1F4D78;   // Crisp bright blueprint blue (explosions, earbud internals & ear cutaway!)
const DEEP_BLUE_BG = 0x153657;   // High-contrast blueprint navy (radio waves & speaker driver!)

export function buildShots({ mode, continuousJourney }) {
  const engine = new Hybrid3DEngine(W, H, { alpha: false, background: STUDIO_BG, fov: 44, shadows: true });
  const asm = buildWirelessEarbudsAssembly();
  engine.add('world', asm.world);

  const CUES = [];
  const cue = (t, type, opts = {}) => CUES.push({ t: Math.max(0, +t.toFixed(3)), type, ...opts });
  const wSafe = (word, line, fallback) => { try { return Wd(word, line); } catch { return fallback; } };

  // Scene start times directly locked to narration lines
  const s1 = 0.0;
  const s2 = L(1);   // ~5.51 s — Music Becomes Data
  const s3 = L(2);   // ~12.28 s — Invisible Bluetooth Signals
  const s4 = L(3);   // ~19.66 s — Inside the Earbud
  const s5 = L(4);   // ~26.73 s — The Tiny Speaker
  const s6 = L(5);   // ~33.09 s — Sound Reaches Your Ear
  const s7 = L(6);   // ~39.02 s — The Big Reveal

  // Spoken word anchors for synchronized visual action
  const pulsesAt = wSafe('air', 0, 2.2);
  const chunksAt = wSafe('chunks', 1, s2 + 2.6);
  const radioAt  = wSafe('radio', 2, s3 + 2.4);
  const chipAt   = wSafe('chip', 3, s4 + 2.3);
  const recAt    = wSafe('reconstructs', 3, s4 + 4.2);
  const diaphAt  = wSafe('diaphragm', 4, s5 + 2.8);
  const earAt    = wSafe('ears', 5, s6 + 2.5);
  const wiresAt  = wSafe('wires', 6, s7 + 0.6);

  // ── Continuous Catmull-Rom Camera Journey (calibrated for 9:16 vertical FOV!) ──
  engine.cameraRig.setPath([
    // Scene 1: Wide establishing -> slow dolly-in -> gentle orbit toward earbud -> swing to phone screen
    { time: 0.0,         pos: [0.00, 2.25, 10.60], lookAt: [0.00, 0.05, 0.00],  fov: 44, mode: 'settle' },
    { time: s2 - 1.35,   pos: [0.85, 1.40, 8.75],  lookAt: [0.22, 0.12, 0.05],  fov: 43, mode: 'macro' },
    { time: s2 - 0.10,   pos: [-0.95, 0.55, 5.20], lookAt: [-1.08, 0.25, 0.00], fov: 42, mode: 'transit' },

    // Scene 2: Screen macro -> dive into exploded phone -> orbit PCB & BT chip -> zoom antenna
    { time: s2 + 1.35,   pos: [0.15, 0.35, 6.20],  lookAt: [0.00, 0.22, 0.00],  fov: 44, mode: 'transit' },
    { time: s3 - 1.95,   pos: [2.25, 0.90, 7.25],  lookAt: [0.00, 0.28, 0.00],  fov: 44, mode: 'macro' },
    { time: s3 - 0.12,   pos: [1.15, 1.12, 4.85],  lookAt: [0.58, 0.92, 0.08],  fov: 43, mode: 'transit' },

    // Scene 3: Macro antenna -> smooth flythrough following packets -> pullback revealing earbuds (wide air gap!)
    { time: s3 + 1.50,   pos: [-0.45, 1.05, 10.20], lookAt: [-0.15, 0.48, 0.08], fov: 46, mode: 'transit' },
    { time: s3 + 4.10,   pos: [0.15, 1.15, 11.40],  lookAt: [0.02, 0.36, 0.12],  fov: 46, mode: 'track' },
    { time: s4 - 0.20,   pos: [0.95, 0.95, 9.60],   lookAt: [0.25, 0.20, 0.05],  fov: 45, mode: 'transit' },

    // Scene 4: Smooth macro orbit around exploded earbud -> close-up on yellow BT chip (compact 9:16 margins!)
    { time: s4 + 1.75,   pos: [1.45, 0.90, 9.35],  lookAt: [0.00, 0.06, 0.00],  fov: 45, mode: 'transit' },
    { time: s4 + 4.30,   pos: [-1.15, 0.80, 8.65], lookAt: [-0.02, 0.15, 0.18], fov: 45, mode: 'macro' },
    { time: s5 - 0.18,   pos: [0.95, 0.55, 6.20],  lookAt: [0.25, 0.20, 0.10],  fov: 43, mode: 'transit' },

    // Scene 5: Speaker driver fills frame -> orbit exploded magnet/coil/diaphragm -> macro close-up
    { time: s5 + 1.65,   pos: [1.85, 1.45, 7.65],  lookAt: [0.00, 0.25, 0.00],  fov: 45, mode: 'transit' },
    { time: s5 + 4.20,   pos: [-1.55, 1.70, 7.35], lookAt: [0.00, 0.42, 0.00],  fov: 44, mode: 'macro' },
    { time: s6 - 0.15,   pos: [0.25, 1.05, 8.60],  lookAt: [0.00, 0.25, 0.00],  fov: 45, mode: 'transit' },

    // Scene 6: Tracking sound waves toward stylized ear -> gentle pullback revealing earbud + ear + inner ear!
    { time: s6 + 1.90,   pos: [0.05, 0.95, 10.60], lookAt: [-0.02, 0.18, 0.00], fov: 45, mode: 'transit' },
    { time: s7 - 0.25,   pos: [0.10, 1.05, 10.80], lookAt: [0.02, 0.16, 0.00],  fov: 45, mode: 'settle' },

    // Scene 7: Smooth pullback -> gentle orbit -> cinematic settle under HowThingsCompute brand header
    { time: s7 + 2.20,   pos: [-0.55, 2.05, 10.75], lookAt: [0.00, 0.22, 0.00], fov: 44, mode: 'settle' },
    { time: T.dur,       pos: [0.00, 2.25, 10.90],  lookAt: [0.00, 0.22, 0.00], fov: 44, mode: 'settle' },
  ], { breathing: 0.40, tension: 0.38 });

  // ── Subtle Soft Procedural SFX Cues (all rounded, <5 kHz, voice-safe!) ─────
  cue(0.25, 'whoosh', { dur: 0.55, gain: 0.55 });
  cue(pulsesAt, 'sparkle', { dur: 0.85, gain: 0.52 });
  cue(pulsesAt + 1.35, 'pop', { gain: 0.45 });

  cue(s2 + 0.15, 'whoosh', { dur: 0.50, gain: 0.55 });
  cue(s2 + 0.90, 'slide', { dur: 0.90, gain: 0.55 });
  cue(chunksAt, 'pop', { gain: 0.42 });
  cue(chunksAt + 0.28, 'pop', { gain: 0.38 });
  cue(chunksAt + 0.56, 'tock', { gain: 0.48 });

  cue(s3 + 0.15, 'zip', { gain: 0.55 });
  cue(radioAt, 'whoosh', { dur: 0.80, gain: 0.55 });
  cue(radioAt + 2.1, 'sparkle', { dur: 0.70, gain: 0.42 });

  cue(s4 + 0.20, 'slide', { dur: 0.95, gain: 0.60 });
  cue(s4 + 1.15, 'pop', { gain: 0.42 });
  cue(s4 + 1.55, 'pop', { gain: 0.38 });
  cue(chipAt, 'tock', { gain: 0.52 });
  cue(recAt, 'sparkle', { dur: 0.90, gain: 0.52 });

  cue(s5 + 0.25, 'slide', { dur: 0.85, gain: 0.58 });
  cue(diaphAt, 'boing', { gain: 0.42 });
  cue(diaphAt + 1.1, 'whoosh', { dur: 0.65, gain: 0.48 });

  cue(s6 + 0.25, 'whoosh', { dur: 0.65, gain: 0.52 });
  cue(earAt, 'sparkle', { dur: 0.95, gain: 0.50 });

  cue(s7 + 0.20, 'slide', { dur: 0.90, gain: 0.55 });
  cue(wiresAt + 0.3, 'pop', { gain: 0.45 });
  cue(T.dur - 2.6, 'sparkle', { dur: 1.25, gain: 0.55 });

  // ── Per-Frame Deterministic Scene Updater ──────────────────────────────────
  function renderFrame(t) {
    // 1. Background blend & crisp blueprint grid (HIGH-CONTRAST bright teal/blueprint palette — zero white washout!)
    if (t < s2) {
      asm.platform.visible = true;
      setGroupOpacity(asm.platform, 1);
      engine.setBackgroundBlend(STUDIO_BG, TECH_BLUE_BG, smoothstep(s2 - 1.1, s2, t));
      engine.setGridOpacity(smoothstep(s2 - 0.9, s2 + 0.2, t) * 0.28);
    } else if (t < s3) {
      const k = smoothstep(s2, s2 + 0.9, t);
      setGroupOpacity(asm.platform, 1 - k);
      engine.setBackgroundBlend(TECH_BLUE_BG, DEEP_BLUE_BG, smoothstep(s3 - 0.8, s3 + 0.4, t));
      engine.setGridOpacity(lerp(0.28, 0.36, smoothstep(s2, s3, t)));
    } else if (t < s4) {
      setGroupOpacity(asm.platform, 0);
      engine.setBackgroundBlend(DEEP_BLUE_BG, TECH_BLUE_BG, smoothstep(s4 - 0.9, s4 + 0.2, t));
      engine.setGridOpacity(lerp(0.36, 0.28, smoothstep(s4 - 0.8, s4 + 0.3, t)));
    } else if (t < s5) {
      setGroupOpacity(asm.platform, 0);
      engine.setBackgroundBlend(TECH_BLUE_BG, DEEP_BLUE_BG, smoothstep(s5 - 0.9, s5 + 0.2, t));
      engine.setGridOpacity(lerp(0.28, 0.38, smoothstep(s5 - 0.8, s5 + 0.3, t)));
    } else if (t < s6) {
      setGroupOpacity(asm.platform, 0);
      engine.setBackgroundBlend(DEEP_BLUE_BG, TECH_BLUE_BG, smoothstep(s6 - 0.9, s6 + 0.3, t));
      engine.setGridOpacity(lerp(0.38, 0.26, smoothstep(s6 - 0.8, s6 + 0.4, t)));
    } else if (t < s7) {
      const back = smoothstep(s7 - 1.1, s7 + 0.2, t);
      setGroupOpacity(asm.platform, back);
      engine.setBackgroundBlend(TECH_BLUE_BG, STUDIO_BG, smoothstep(s6 + 1.0, s7 + 0.3, t));
      engine.setGridOpacity(0.26 * (1 - back));
    } else {
      asm.platform.visible = true;
      setGroupOpacity(asm.platform, 1);
      engine.setBackgroundBlend(STUDIO_BG, STUDIO_BG, 1);
      engine.setGridOpacity(0);
    }

    // 2. Phone positioning, screen music player animation, and exploded view
    const phoneInS1 = smoothstep(s2 - 0.5, s2 + 0.65, t);
    const phoneOutS3 = smoothstep(s3 - 0.2, s3 + 1.1, t);
    const phoneFadeOut = smoothstep(s4 - 0.6, s4 + 0.35, t);
    const phoneReturn = smoothstep(s7 - 0.5, s7 + 0.65, t);

    let phoneVis = 1.0;
    if (t >= s4 - 0.6 && t < s7 - 0.5) phoneVis = 1 - phoneFadeOut;
    else if (t >= s7 - 0.5) phoneVis = phoneReturn;

    const bob = Math.sin(t * 2.1) * 0.06;
    if (t < s3 + 0.8) {
      const px = lerp(-1.08, 0.0, phoneInS1) + lerp(0.0, -1.42, phoneOutS3);
      const py = lerp(0.32, 0.24, phoneInS1) + bob;
      const sc = lerp(0.76, 0.92, phoneInS1) * lerp(1.0, 0.72, phoneOutS3);
      asm.phoneGroup.position.set(px, py, 0);
      asm.phoneGroup.rotation.set(0.04, lerp(0.24, -0.18, phoneInS1) * (1 - phoneOutS3) + 0.18 * phoneOutS3, 0);
      asm.phoneGroup.scale.setScalar(sc);
    } else if (t >= s7 - 0.6) {
      asm.phoneGroup.position.set(-1.08, 0.26 + bob, 0);
      asm.phoneGroup.rotation.set(0.03, 0.22 + Math.sin(t * 0.8) * 0.05, 0);
      asm.phoneGroup.scale.setScalar(0.76);
    }
    setGroupOpacity(asm.phoneGroup, phoneVis);

    // Phone exploded state (opens in Scene 2, closes cleanly entering Scene 3)
    const pExplode =
      t < s2 + 0.4 ? 0 :
      t < s3 - 0.5 ? smoothstep(s2 + 0.4, s2 + 2.1, t) :
      t < s3 + 0.5 ? 1 - smoothstep(s3 - 0.5, s3 + 0.4, t) : 0;
    asm.phoneExp.setExplode(pExplode, { spread: 0.25 });

    // Live phone screen waveform & fragmentation into data blocks
    const waveBreak = smoothstep(s2 + 1.0, s2 + 2.4, t) * (1 - smoothstep(s3 - 0.3, s3 + 0.4, t));
    asm.musicUI.draw(t, { waveAmp: 1.0, breaking: waveBreak, playPulse: Math.sin(t * 5.0) * 0.5 + 0.5 });

    // Phone BT chip + antenna glow + PCB data chunks (only visible when phone is exploded in Scene 2!)
    const dataActive = smoothstep(s2 + 1.4, s2 + 2.2, t) * (1 - smoothstep(s3 - 0.3, s3 + 0.4, t));
    asm.updateDataChunks(t, dataActive);
    const pbtGlowVal = smoothstep(s2 + 2.3, s2 + 3.1, t) * (1 - smoothstep(s3 - 0.2, s3 + 0.3, t));
    asm.pbtGlow.material.opacity = pbtGlowVal * (0.55 + 0.40 * Math.sin(t * 10));
    const antGlowVal = smoothstep(s3 - 1.1, s3 - 0.2, t) * (1 - smoothstep(s4 - 0.5, s4 + 0.2, t)) * pExplode;
    asm.antGlow.material.opacity = antGlowVal * (0.55 + 0.40 * Math.sin(t * 11));
    asm.pTraceMat.opacity = 0.35 + Math.max(pbtGlowVal, antGlowVal) * 0.65;

    // 3. Hero Earbud + Companion Twin Earbud
    let heroEBVis = 1.0;
    let twinEBVis = 1.0;
    let ebExplode = 0.0;
    let earPulses = 0.0;

    if (t < s2) {
      // Scene 1: earbuds float on right; hero rotates toward camera!
      const rotPop = smoothstep(2.4, 4.2, t);
      asm.heroEarbud.root.position.set(1.02, 0.42 + Math.sin(t * 2.3 + 1.2) * 0.07, 0.14);
      asm.heroEarbud.root.rotation.set(0.08, lerp(-0.45, 0.18, rotPop), -0.10);
      asm.heroEarbud.root.scale.setScalar(0.86);
      asm.twinEarbud.root.position.set(1.56, -0.16 + Math.sin(t * 2.1) * 0.06, -0.35);
      asm.twinEarbud.root.rotation.set(0.06, -0.58, 0.14);
      heroEBVis = 1 - smoothstep(s2 - 0.65, s2 + 0.15, t);
      twinEBVis = heroEBVis;
    } else if (t < s3) {
      heroEBVis = 0; twinEBVis = 0;
    } else if (t < s4) {
      // Scene 3: earbud enters from right awaiting radio packets!
      const enter = smoothstep(s3 + 1.4, s3 + 3.2, t);
      heroEBVis = enter;
      twinEBVis = smoothstep(s3 + 2.0, s3 + 3.6, t) * (1 - smoothstep(s4 - 0.9, s4 - 0.1, t));
      const toCenter = smoothstep(s4 - 1.1, s4 + 0.1, t);
      asm.heroEarbud.root.position.set(lerp(1.48, 0.0, toCenter), lerp(0.32, 0.15, toCenter) + bob, 0.0);
      asm.heroEarbud.root.rotation.set(0.05, lerp(-0.32, 0.08, toCenter), -0.04);
      asm.heroEarbud.root.scale.setScalar(lerp(0.80, 1.0, toCenter));
      asm.twinEarbud.root.position.set(1.92, -0.22, -0.42);
      asm.twinEarbud.root.rotation.set(0.05, -0.52, 0.12);
    } else if (t < s5) {
      // Scene 4: HERO EXPLODED EARBUD centered cleanly!
      heroEBVis = 1.0;
      twinEBVis = 0.0;
      asm.heroEarbud.root.position.set(0.0, 0.14 + bob * 0.5, 0.0);
      asm.heroEarbud.root.rotation.set(0.05, 0.06 + Math.sin((t - s4) * 0.7) * 0.10, 0.0);
      asm.heroEarbud.root.scale.setScalar(1.0);
      ebExplode = smoothstep(s4 + 0.3, s4 + 2.0, t);
      earPulses = smoothstep(s4 + 1.7, s4 + 2.6, t);
      // Yellow glow on earbud BT/DAC chip as signal reconstructs audio!
      const chipGlowK = smoothstep(chipAt - 0.2, recAt + 0.8, t);
      asm.heroEarbud.chipGlow.material.opacity = chipGlowK * (0.58 + 0.38 * Math.sin(t * 10.5));
      asm.heroEarbud.driver.updateVibration(t, chipGlowK * 0.45, 0);
    } else if (t < s6) {
      // Scene 5: zoom past earbud into standalone hero dynamic driver!
      heroEBVis = 1 - smoothstep(s5 - 0.2, s5 + 0.45, t);
      twinEBVis = 0;
      ebExplode = 1;
      earPulses = 0;
    } else if (t < s7) {
      // Scene 6: complete reassembled earbud next to stylized ear!
      const comeIn = smoothstep(s6 + 0.05, s6 + 0.60, t);
      heroEBVis = comeIn;
      twinEBVis = 0;
      ebExplode = 0;
      asm.heroEarbud.chipGlow.material.opacity = 0;
      asm.heroEarbud.driver.updateVibration(t, 0, 0);
      asm.heroEarbud.root.position.set(-1.18, 0.08 + bob * 0.5, 0.08);
      asm.heroEarbud.root.rotation.set(0.05, 0.12, -0.05);
      asm.heroEarbud.root.scale.setScalar(0.80);
    } else {
      // Scene 7: side-by-side studio reveal with smooth reassembly!
      heroEBVis = 1.0;
      twinEBVis = 1.0;
      ebExplode = 0.0;
      asm.heroEarbud.chipGlow.material.opacity = 0;
      asm.heroEarbud.driver.updateVibration(t, 0, 0);
      asm.heroEarbud.root.position.set(1.02, 0.42 + Math.sin(t * 2.2 + 1.0) * 0.06, 0.14);
      asm.heroEarbud.root.rotation.set(0.06, 0.16 + Math.sin(t * 0.7) * 0.06, -0.08);
      asm.heroEarbud.root.scale.setScalar(0.84);
      asm.twinEarbud.root.position.set(1.52, -0.08 + Math.sin(t * 2.0) * 0.05, -0.34);
      asm.twinEarbud.root.rotation.set(0.06, -0.52, 0.12);
    }

    asm.heroEarbud.exp.setExplode(ebExplode, { spread: 0.22 });
    setGroupOpacity(asm.heroEarbud.root, heroEBVis);
    setGroupOpacity(asm.twinEarbud.root, twinEBVis);
    asm.updateEarPulses(t, earPulses);

    // 4. Floating Music Notes (Scene 1 before pulses + Scene 7 finale!)
    const notesS1 = (1 - smoothstep(pulsesAt - 0.15, pulsesAt + 0.65, t));
    const notesS7 = smoothstep(s7 + 1.2, s7 + 2.4, t);
    const notesAlpha = Math.max(notesS1, notesS7);
    asm.musicNotes.forEach((n, i) => {
      n.visible = notesAlpha > 0.02;
      if (!n.visible) return;
      const anchorX = t < s4 ? -0.95 : 1.15;
      const anchorY = t < s4 ? 1.05 : 1.12;
      const u = ((t * 0.55) + i * 0.27) % 1;
      n.position.set(
        anchorX + (i % 2 === 0 ? -0.42 : 0.44) + Math.sin(t * 2.4 + i) * 0.18,
        anchorY + u * 1.15,
        0.25 + (i % 3) * 0.12
      );
      n.rotation.z = Math.sin(t * 2.8 + i) * 0.18;
      n.scale.setScalar((0.75 + 0.22 * Math.sin(u * Math.PI)) * clamp01(notesAlpha * 1.3));
    });

    // 5. Radio Waves & Traveling Air Data Packets (Scenes 1, 3, 7)
    let arcAlpha = 0, packetAlpha = 0, sineAlpha = 0;
    let ptA = [-0.45, 0.85, 0.05];
    let ptB = [0.85, 0.55, 0.12];
    if (t < s2) {
      arcAlpha = smoothstep(pulsesAt, pulsesAt + 0.5, t) * (1 - smoothstep(s2 - 0.5, s2, t));
      packetAlpha = arcAlpha;
    } else if (t >= s3 - 0.2 && t < s4 + 0.1) {
      ptA = [-0.90, 0.96, 0.08];
      ptB = [1.34, 0.48, 0.10];
      arcAlpha = smoothstep(s3 - 0.2, s3 + 0.65, t) * (1 - smoothstep(s4 - 0.5, s4 + 0.1, t));
      packetAlpha = arcAlpha;
      sineAlpha = smoothstep(radioAt - 0.2, radioAt + 0.6, t) * (1 - smoothstep(s4 - 0.8, s4 - 0.1, t));
    } else if (t >= s7 + 0.2) {
      arcAlpha = smoothstep(s7 + 0.2, s7 + 1.1, t) * 0.85;
      packetAlpha = arcAlpha;
    }
    asm.updateRadioBridge(t, ptA, ptB, { arcAlpha, packetAlpha, sineAlpha, speed: t < s4 && t >= s3 ? 0.72 : 0.62 });

    // 6. Standalone Hero Dynamic Speaker Driver (Scene 5!)
    let drvVis = 0;
    let drvExp = 0;
    if (t >= s5 - 0.2 && t < s6 + 0.22) {
      drvVis = smoothstep(s5 - 0.2, s5 + 0.45, t) * (1 - smoothstep(s6 - 0.30, s6 + 0.18, t));
      drvExp = smoothstep(s5 + 0.2, s5 + 1.65, t);
      asm.heroDriver.root.position.set(0.0, 0.15 + bob * 0.4, 0.0);
      asm.heroDriver.root.rotation.set(0.28, -0.22 + Math.sin((t - s5) * 0.8) * 0.18, 0.0);
      asm.heroDriver.root.scale.setScalar(1.02);
      asm.heroDriver.exp.setExplode(drvExp, { spread: 0.20 });
      asm.heroDriver.updateVibration(t, smoothstep(s5 + 1.1, diaphAt + 0.4, t), drvExp);
    }
    setGroupOpacity(asm.heroDriver.root, drvVis);

    // 7. Stylized Human Ear & Inner Ear Cutaway (Scene 6!)
    let earVis = 0;
    if (t >= s6 + 0.05 && t < s7 + 0.35) {
      earVis = smoothstep(s6 + 0.05, s6 + 0.60, t) * (1 - smoothstep(s7 - 0.35, s7 + 0.30, t));
      asm.ear.root.position.set(0.32, 0.12 + bob * 0.3, 0.0);
      asm.ear.root.scale.setScalar(0.80);
      const cochleaIn = smoothstep(earAt - 0.3, earAt + 0.5, t);
      asm.ear.cochleaBadge.scale.setScalar(lerp(0.60, 0.78, cochleaIn));
      setGroupOpacity(asm.ear.cochleaBadge, earVis * cochleaIn);
      asm.updateEarWaves(t, earVis);
    }
    setGroupOpacity(asm.ear.root, earVis);

    // Update continuous camera spline!
    const camMeta = engine.cameraRig.update(engine.camera, t);

    // 8. Build Context-Aware Floating Pill Labels (STRICTLY clear of captions at y=1400!)
    const labels = [];
    if (t >= s2 + 1.2 && t < s3 - 0.2) {
      const a = smoothstep(s2 + 1.2, s2 + 1.9, t) * (1 - smoothstep(s3 - 0.6, s3 - 0.2, t));
      labels.push(
        { text: 'BT 5.3 CHIP', obj: asm.phoneBT, offset: [-0.15, 0.48, 0.15], alpha: a, bg: '#FFD43B', fg: '#1A1A1E' },
        { text: 'ANTENNA', obj: asm.phoneAntenna, offset: [0.35, 0.55, 0.15], alpha: a * smoothstep(s2 + 2.4, s2 + 3.0, t), bg: '#4FD1E8', fg: '#0E1A2B' },
      );
    } else if (t >= s3 + 0.6 && t < s4 - 0.2) {
      const a = smoothstep(s3 + 0.6, s3 + 1.3, t) * (1 - smoothstep(s4 - 0.7, s4 - 0.2, t));
      labels.push(
        { text: '2.4 GHz RADIO WAVES', x: W / 2, y: 265, alpha: a, bg: '#4FD1E8', fg: '#0E1A2B', size: 32 },
        { text: 'DATA PACKETS', x: W / 2, y: 380, alpha: a * smoothstep(radioAt, radioAt + 0.6, t), bg: '#FFD43B', fg: '#1A1A1E', size: 30 },
      );
    } else if (t >= s4 + 1.1 && t < s5 - 0.2) {
      const a = smoothstep(s4 + 1.1, s4 + 1.9, t) * (1 - smoothstep(s5 - 0.6, s5 - 0.2, t));
      labels.push(
        ...asm.heroEarbud.exp.collectLabels({
          antenna: a,
          btChip: a,
          battery: a * 0.96,
          driver: a,
        }),
      );
    } else if (t >= s5 + 0.9 && t < s6 - 0.2) {
      const a = smoothstep(s5 + 0.9, s5 + 1.6, t) * (1 - smoothstep(s6 - 0.6, s6 - 0.2, t));
      labels.push(
        ...asm.heroDriver.exp.collectLabels({
          diaphragm: a,
          voiceCoil: a,
          magnet: a,
          housing: a * 0.96,
        }),
      );
    } else if (t >= s6 + 0.6 && t < s7 - 0.2) {
      const a = smoothstep(s6 + 0.6, s6 + 1.2, t) * (1 - smoothstep(s7 - 0.6, s7 - 0.2, t));
      labels.push(
        { text: 'SOUND WAVES', x: 305, y: 695, alpha: a, bg: '#4FD1E8', fg: '#0E1A2B', size: 30 },
        { text: 'INNER EAR', obj: asm.ear.cochleaBadge, offset: [0.0, 0.92, 0.1], alpha: a * smoothstep(earAt - 0.2, earAt + 0.4, t), bg: '#FFD43B', fg: '#1A1A1E' },
      );
    }

    // Subtle opening series pill + final HowThingsCompute hero brand header
    const openingAlpha = t < 2.2 ? (1 - smoothstep(1.5, 2.2, t)) * smoothstep(0.05, 0.45, t) : 0;
    const brandAlpha = t >= s7 + 1.6 ? smoothstep(s7 + 1.6, s7 + 2.8, t) : 0;

    engine.renderTo(ctx, t, {
      labels,
      brandAlpha,
      showOpeningTag: true,
      openingTagAlpha: openingAlpha,
      dof: camMeta.dof || 0,
    });
  }

  // Wrap as continuous single-take Hybrid 3D shots so captions & cues remain 100% compatible!
  const shots = [
    { id: 's1_mystery',   at: s1, cam: [W / 2, H / 2], zoom: 1, transitionMode: 'continuous', draw: (lt, d, t) => renderFrame(t) },
    { id: 's2_data',      at: s2, cam: [W / 2, H / 2], zoom: 1, transitionMode: 'continuous', draw: (lt, d, t) => renderFrame(t) },
    { id: 's3_bluetooth', at: s3, cam: [W / 2, H / 2], zoom: 1, transitionMode: 'continuous', draw: (lt, d, t) => renderFrame(t) },
    { id: 's4_earbud',    at: s4, cam: [W / 2, H / 2], zoom: 1, transitionMode: 'continuous', draw: (lt, d, t) => renderFrame(t) },
    { id: 's5_speaker',   at: s5, cam: [W / 2, H / 2], zoom: 1, transitionMode: 'continuous', draw: (lt, d, t) => renderFrame(t) },
    { id: 's6_ear',       at: s6, cam: [W / 2, H / 2], zoom: 1, transitionMode: 'continuous', draw: (lt, d, t) => renderFrame(t) },
    { id: 's7_reveal',    at: s7, cam: [W / 2, H / 2], zoom: 1, transitionMode: 'continuous', draw: (lt, d, t) => renderFrame(t) },
  ];

  return {
    shots,
    cues: CUES,
    scene3D: engine,
    mode: mode || 'HYBRID_3D_EXPLODED_VIEW',
    continuousJourney: continuousJourney ?? true,
  };
}
