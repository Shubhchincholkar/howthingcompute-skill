// How Touchscreens Know Exactly Where Your Finger Is — HYBRID_3D_EXPLODED_VIEW (50.08 s, 9:16).
// Built directly on the upgraded flat-vector-explainer v2.0 plugin (Hybrid3DEngine + CameraRig3D + ExplodedObject).
import { ctx, W, H, clamp, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import {
  Hybrid3DEngine, PAL, smoothstep, easeInOutCubic, lerp, clamp01,
} from './core/hybrid3d/engine3d.js';
import { buildTouchscreenAssembly } from './scene3d/touchscreen.js';

function drawReticleAndHUD(p, text, color = '#4FD1E8', alpha = 1, crossLen = 78) {
  if (!p.visible || alpha <= 0.02) return;
  const x = clamp(p.x, 120, W - 120);
  const y = clamp(p.y, 175, 1140); // Strictly clear of captions at y=1400!
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.translate(x, y);

  // Subtle dashed crosshair arms
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.moveTo(-crossLen, 0); ctx.lineTo(-28, 0);
  ctx.moveTo(28, 0); ctx.lineTo(crossLen, 0);
  ctx.moveTo(0, -crossLen); ctx.lineTo(0, -28);
  ctx.moveTo(0, 28); ctx.lineTo(0, crossLen);
  ctx.stroke();
  ctx.setLineDash([]);

  // Crisp target ring
  const sc = eob(clamp01(alpha));
  ctx.scale(sc, sc);
  ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.strokeStyle = '#1A1A1E'; ctx.lineWidth = 10; ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#FFD43B'; ctx.fill();

  // Coordinate readout pill cleanly beside/above reticle
  if (text) {
    ctx.translate(0, y > 960 ? -68 : -64);
    ctx.font = '900 32px Inter';
    const tw = ctx.measureText(text).width;
    const pw = tw + 40, ph = 52;
    ctx.fillStyle = '#1A1A1E';
    ctx.beginPath(); ctx.roundRect(-pw / 2 + 4, -ph / 2 + 5, pw, ph, 26); ctx.fill();
    ctx.fillStyle = '#0E1A2B';
    ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, 26); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = color; ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 1);
  }
  ctx.restore();
}

function drawConnectorLine(a, b, color = '#7ED957', alpha = 1) {
  if (!a.visible || !b.visible || alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = clamp01(alpha) * 0.85;
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(clamp(a.x, 40, W - 40), clamp(a.y, 120, 1180));
  ctx.lineTo(clamp(b.x, 40, W - 40), clamp(b.y, 120, 1180));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

export function buildShots({ mode, continuousJourney }) {
  const engine = new Hybrid3DEngine(W, H, { alpha: false, background: PAL.bg, fov: 44, shadows: true });
  const ts = buildTouchscreenAssembly();
  engine.add('phone', ts.phone, { pos: [0, 0.25, 0], rot: [0.10, -0.18, 0], scale: 1.0 });

  const CUES = [];
  const cue = (t, type, opts = {}) => CUES.push({ t: Math.max(0, +t.toFixed(3)), type, ...opts });
  const wSafe = (word, line, fallback) => { try { return Wd(word, line); } catch { return fallback; } };

  const s1 = 0;                 // Line 0: finger macro + between pixels
  const s2 = L(1);              // Line 1: beneath glass -> exploded layers
  const s3a = L(2);             // Line 2: electrical interactions
  const s3b = L(3);             // Line 3: conductive finger disturbs field
  const s4a = L(4);             // Line 4: controller scans grid + heatmap
  const s4b = L(5);             // Line 5: comparing signals -> exact X, Y
  const s5a = L(6);             // Line 6: continuous swipe/tap/pinch-to-zoom
  const s5b = L(7);             // Line 7: all without a single mechanical button
  const s6 = L(8);              // Line 8: Follow HowThingsCompute

  const touchAt = wSafe('touching', 0, 3.6);
  const closeAt = wSafe('close', 3, s3b + 1.8);
  const pinchAt = wSafe('pinch', 6, s5a + 3.6);
  const zoomAt = wSafe('zoom', 6, s5a + 4.4);

  // Continuous single-take CatmullRomCurve3 camera calibrated specifically for 9:16 vertical!
  engine.cameraRig.setPath([
    // Scene 1: Macro angled view of smartphone screen + finger descending
    { time: 0.0,         pos: [1.55, 3.85, 6.25], lookAt: [0.0, 0.35, 0.15],  fov: 43, mode: 'settle' },
    { time: s2 - 0.15,   pos: [1.05, 2.75, 4.35], lookAt: [0.05, 0.48, -0.05], fov: 41, mode: 'macro' },

    // Scene 2: Glide through protective glass into dramatic 3D exploded-view orbit (ALL 5 layers framed!)
    { time: s2 + 2.1,    pos: [4.25, 3.05, 6.85], lookAt: [0.0, 0.35, 0.0],   fov: 46, mode: 'transit' },
    { time: s3a - 0.15,  pos: [-3.75, 3.15, 6.95], lookAt: [0.0, 0.42, 0.0],  fov: 46, mode: 'macro' },

    // Scene 3: Dive inside the sensor grid -> subtle arched electric field loops & disturbance!
    { time: s3a + 1.5,   pos: [1.65, 2.55, 3.75], lookAt: [0.08, 1.32, -0.15], fov: 42, mode: 'transit' },
    { time: s3b + 3.2,   pos: [1.45, 2.35, 3.15], lookAt: [0.05, 1.36, -0.12], fov: 41, mode: 'macro' },
    { time: s4a - 0.20,  pos: [-1.25, 2.45, 3.65], lookAt: [0.05, 1.25, 0.15], fov: 43, mode: 'transit' },

    // Scene 4: Controller scan -> smooth angled-to-TOP-DOWN technical heatmap & X/Y coordinates!
    { time: s4a + 2.2,   pos: [0.25, 5.95, 2.05], lookAt: [0.0, 1.15, 0.10],  fov: 44, mode: 'transit' },
    { time: s4b + 2.4,   pos: [0.02, 5.75, 1.08], lookAt: [0.0, 1.18, 0.0],   fov: 43, mode: 'macro' },
    { time: s5a - 0.25,  pos: [0.15, 5.35, 1.95], lookAt: [0.0, 1.08, 0.0],   fov: 44, mode: 'settle' },

    // Scene 5: Tilt back to dynamic 3/4 view for pinch-to-zoom -> smooth reassembly!
    { time: s5a + 2.0,   pos: [1.75, 4.15, 5.15], lookAt: [0.0, 0.45, 0.0],   fov: 43, mode: 'transit' },
    { time: s5b + 1.0,   pos: [1.45, 3.75, 5.85], lookAt: [0.0, 0.32, 0.0],   fov: 43, mode: 'settle' },

    // Scene 6: Clean final hero pull-back beneath HowThingsCompute brand header (entire phone clearly framed!)
    { time: s6 + 1.2,    pos: [1.05, 4.95, 8.85], lookAt: [0.0, 0.05, -0.05], fov: 44, mode: 'settle' },
    { time: T.dur,       pos: [0.85, 4.85, 9.25], lookAt: [0.0, 0.0, -0.05], fov: 44, mode: 'settle' },
  ]);

  // Tactile subtle SFX cues anchored strictly to narration beats
  cue(0.25, 'whoosh', { gain: 0.42, dur: 0.5 });
  cue(touchAt, 'tock', { gain: 0.72 });
  cue(touchAt + 0.05, 'pop', { gain: 0.45 });
  cue(s2 - 0.05, 'slide', { gain: 0.55, dur: 0.9 });
  cue(s3a, 'whoosh', { gain: 0.48, dur: 0.55 });
  cue(closeAt, 'bubbles', { gain: 0.36, dur: 0.85 });
  cue(s4a, 'zip', { gain: 0.45, dur: 0.55 });
  cue(s4a + 1.6, 'zip', { gain: 0.40, dur: 0.55 });
  cue(s4b + 1.4, 'pop', { gain: 0.58 });
  cue(s4b + 1.55, 'sparkle', { gain: 0.42, dur: 0.65 });
  cue(s5a, 'whoosh', { gain: 0.45, dur: 0.45 });
  cue(pinchAt, 'slide', { gain: 0.45, dur: 0.65 });
  cue(zoomAt, 'pop', { gain: 0.50 });
  cue(s5b + 0.2, 'slide', { gain: 0.50, dur: 0.7 });
  cue(s5b + 1.0, 'thud', { gain: 0.48 });
  cue(s6, 'pop', { gain: 0.55 });
  cue(s6 + 0.18, 'sparkle', { gain: 0.40, dur: 0.7 });

  const cCream = 0xF4F1EA;
  const cSky = 0xD7EEF8;
  const cBlueprint = 0x173A5C;

  function renderFrame(lt, d, t) {
    // 1. Bright, clean studio-to-blueprint background transitions (NEVER dull black!)
    const explodeEnv = smoothstep(s2 - 0.35, s2 + 0.45, t) * (1 - smoothstep(s5a - 0.2, s5a + 0.65, t));
    const deepFieldEnv = smoothstep(s3a - 0.4, s3a + 0.6, t) * (1 - smoothstep(s5a - 0.6, s5a + 0.45, t));

    if (deepFieldEnv > 0.01) {
      engine.setBackgroundBlend(cSky, cBlueprint, deepFieldEnv);
    } else {
      engine.setBackgroundBlend(cCream, cSky, explodeEnv);
    }
    engine.setGridOpacity(deepFieldEnv * 0.30 + explodeEnv * 0.08);

    // 2. Smooth vertical exploded layer stack (separates Scene 2, holds Scene 3-4, reassembles Scene 5!)
    const explodeAmt = smoothstep(s2 - 0.1, s2 + 1.25, t) * (1 - smoothstep(s5a + 0.4, s5b + 1.15, t));
    const glassOp = lerp(0.18, 0.12, smoothstep(s2 + 0.9, s3a + 0.5, t) * (1 - smoothstep(s5a + 0.1, s5a + 0.9, t)));
    const dispOp = lerp(1.0, 0.28, smoothstep(s3a - 0.1, s3a + 0.75, t) * (1 - smoothstep(s5a - 0.3, s5a + 0.5, t)));

    // 3. Electric field, sequential scan bar & heatmap envelopes
    const fieldAlpha = smoothstep(s2 + 1.8, s3a + 0.6, t) * (1 - smoothstep(s5a - 0.2, s5a + 0.5, t));
    const scanPhase = t >= s4a && t < s5a
      ? ((t - s4a) * 0.55) % 1.0
      : (t >= s5a && t < s5b ? ((t - s5a) * 0.9) % 1.0 : -1);
    const heatmapAlpha = Math.max(
      smoothstep(s3b + 0.9, s3b + 2.2, t) * (1 - smoothstep(s5b - 0.2, s5b + 0.4, t)),
      smoothstep(s5a + 0.2, s5a + 0.8, t) * (1 - smoothstep(s5b - 0.2, s5b + 0.5, t))
    );
    const icGlow = smoothstep(s4a - 0.15, s4a + 0.45, t) * (1 - smoothstep(s5b, s5b + 0.5, t));

    // 4. Stylized conductive finger(s) & gesture choreography!
    let touches = [];
    let screenZoom = 1.0;
    let ripple = 0;
    const showSubpixels = smoothstep(2.0, 3.2, t) * (1 - smoothstep(s2 + 0.1, s2 + 0.8, t));

    if (t < s2 + 0.2) {
      // Scene 1: Finger A glides onto the screen and touches between pixels!
      const approach = smoothstep(0.6, touchAt, t);
      const lift = smoothstep(s2 - 0.4, s2 + 0.2, t);
      touches = [{
        x: 0.18,
        z: -0.18,
        hover: lerp(0.85, 0.01, approach) + lift * 0.8,
        strength: clamp01(approach * (1 - lift)),
        alpha: 1 - lift,
      }];
      ripple = t >= touchAt && t < touchAt + 1.0 ? (t - touchAt) : 0;
    } else if (t >= s3b - 0.2 && t < s5a - 0.1) {
      // Scene 3–4: Conductive Finger A approaches, disturbs electric field, glides slowly as controller tracks X/Y!
      const inA = smoothstep(s3b - 0.1, closeAt + 0.4, t);
      const glide = easeInOutCubic(smoothstep(s4a + 0.8, s4b + 2.6, t));
      const fx = lerp(0.14, -0.22, glide);
      const fz = lerp(-0.22, 0.18, glide);
      // Gently fade fingertip slightly during top-down heatmap view so the glowing peak shines clearly!
      const topDownFade = lerp(1.0, 0.34, smoothstep(s4a + 1.0, s4a + 2.0, t));
      touches = [{
        x: fx,
        z: fz,
        hover: lerp(0.95, 0.05, inA),
        strength: inA,
        alpha: smoothstep(s3b - 0.15, s3b + 0.4, t) * topDownFade,
      }];
    } else if (t >= s5a - 0.1 && t < s5b + 0.4) {
      // Scene 5: True Multi-Touch Pinch-to-Zoom! Two fingers separate while live UI zooms!
      const fIn = smoothstep(s5a - 0.05, s5a + 0.55, t);
      const fOut = 1 - smoothstep(s5b - 0.35, s5b + 0.25, t);
      const spread = easeInOutCubic(smoothstep(s5a + 0.8, zoomAt + 0.3, t));
      const sepX = lerp(0.18, 0.62, spread);
      const sepZ = lerp(0.22, 0.82, spread);
      touches = [
        { x: -sepX, z: sepZ * 0.85, hover: lerp(0.65, 0.01, fIn), strength: fIn * fOut, alpha: fIn * fOut },
        { x:  sepX, z: -sepZ * 0.78, hover: lerp(0.65, 0.01, fIn), strength: fIn * fOut, alpha: fIn * fOut },
      ];
      screenZoom = lerp(1.0, 1.88, spread);
    } else if (t >= s5b + 0.4) {
      screenZoom = 1.88;
    }

    // Gentle floating tilt when assembled at opening/ending
    const floatY = 0.25 + (t > s6 ? Math.sin(t * 1.4) * 0.08 : 0);
    ts.root.position.set(0, floatY, 0);
    ts.root.rotation.set(0.10, -0.18 + (t > s6 ? Math.sin(t * 0.7) * 0.08 : 0), 0);

    // Update 3D smartphone & capacitive physics!
    ts.updateState({
      explode: explodeAmt,
      glassOpacity: glassOp,
      displayOpacity: dispOp,
      fieldAlpha,
      scanProgress: scanPhase,
      heatmapAlpha,
      touches,
      icGlow,
      zoom: screenZoom,
      showSubpixels,
      ripple,
      t,
    });

    // Update continuous camera
    const camInfo = engine.cameraRig.update(engine.camera, t);

    // Collect crisp non-overlapping floating labels matching caption typography
    const layerLabelAlpha = smoothstep(s2 + 0.35, s2 + 0.95, t) * (1 - smoothstep(s3a - 0.15, s3a + 0.45, t));
    const labels = [
      ...ts.phone.collectLabels({
        glass: layerLabelAlpha,
        sensor: layerLabelAlpha,
        display: layerLabelAlpha,
        pcb: Math.max(layerLabelAlpha, smoothstep(s4a - 0.1, s4a + 0.3, t) * (1 - smoothstep(s4a + 1.5, s4a + 2.0, t))),
      }),
    ];

    const fieldLblAlpha = smoothstep(s3a + 0.35, s3a + 0.85, t) * (1 - smoothstep(s4a - 0.25, s4a + 0.25, t));
    if (fieldLblAlpha > 0.02) {
      labels.push({
        text: 'TX / RX FIELD',
        obj: ts.layers.sensorLayer,
        offset: [0.0, 0.52, -1.25],
        alpha: fieldLblAlpha,
        bg: '#4FD1E8', fg: '#1A1A1E', size: 32,
      });
    }
    const hmLblAlpha = smoothstep(s4a + 0.8, s4a + 1.4, t) * (1 - smoothstep(s4b + 0.2, s4b + 0.65, t));
    if (hmLblAlpha > 0.02) {
      labels.push({
        text: 'ΔC HEATMAP',
        obj: ts.layers.sensorLayer,
        offset: [0.0, 0.38, -1.42],
        alpha: hmLblAlpha,
        bg: '#FF8C42', fg: '#FFFFFF', size: 32,
      });
    }

    // Render 3D scene + floating pills + brand header (captions drawn right after in main.js!)
    engine.renderTo(ctx, t, {
      labels,
      brandAlpha: smoothstep(s6 - 0.05, s6 + 0.45, t),
      showOpeningTag: t < 2.6,
      openingTagAlpha: clamp01(1 - (t - 2.0) / 0.55),
      dof: camInfo.dof,
    });

    // Projected 2D scientific reticles & live X/Y coordinate readouts (anchored directly to rotated 3D fingers!)
    const coordAlpha = smoothstep(s4b - 0.15, s4b + 0.35, t) * (1 - smoothstep(s5a - 0.2, s5a + 0.25, t));
    if (coordAlpha > 0.02 && touches[0]) {
      const p = engine.project(ts.fingerA, [0, 0.02, 0]);
      const { px, py } = ts.toPixelCoords(touches[0].x, touches[0].z);
      drawReticleAndHUD(p, `X: ${px}   Y: ${py}`, '#4FD1E8', coordAlpha, 86);
    }

    const scanLineAlpha = smoothstep(s4a + 0.3, s4a + 0.7, t) * (1 - smoothstep(s4a + 2.2, s4a + 2.7, t));
    if (scanLineAlpha > 0.02) {
      const pIC = engine.project(ts.touchIcGroup, [0, 0.08, 0]);
      const pGrid = engine.project(ts.layers.sensorLayer, [0, 0.08, 0.2]);
      drawConnectorLine(pIC, pGrid, '#7ED957', scanLineAlpha);
    }

    const mtAlpha = smoothstep(s5a + 0.45, s5a + 0.9, t) * (1 - smoothstep(s5b - 0.25, s5b + 0.25, t));
    if (mtAlpha > 0.02 && touches.length === 2) {
      const p0 = engine.project(ts.fingerA, [0, 0.02, 0]);
      const p1 = engine.project(ts.fingerB, [0, 0.02, 0]);
      drawConnectorLine(p0, p1, '#FFD43B', mtAlpha);
      drawReticleAndHUD(p0, 'T1', '#4FD1E8', mtAlpha, 54);
      drawReticleAndHUD(p1, 'T2', '#FF8C42', mtAlpha, 54);
    }
  }

  return {
    mode,
    continuousJourney,
    scene3D: engine,
    shots: [
      { id: 'S01', at: s1,  transitionMode: 'continuous', note: 'Macro finger touch + sub-pixel grid reveal', draw: renderFrame },
      { id: 'S02', at: s2,  transitionMode: 'continuous', note: 'Dive through glass into 3D exploded 4-layer stack', draw: renderFrame },
      { id: 'S03', at: s3a, transitionMode: 'continuous', note: 'TX/RX electric-field loops & conductive finger disturbance', draw: renderFrame },
      { id: 'S04', at: s4a, transitionMode: 'continuous', note: 'Controller scan wave -> top-down heatmap -> X/Y coordinates', draw: renderFrame },
      { id: 'S05', at: s5a, transitionMode: 'continuous', note: 'Dual-finger pinch-to-zoom & smooth layer reassembly', draw: renderFrame },
      { id: 'S06', at: s6,  transitionMode: 'continuous', note: 'Assembled phone pull-back + HowThingsCompute end card', draw: renderFrame },
    ],
    cues: CUES,
  };
}
