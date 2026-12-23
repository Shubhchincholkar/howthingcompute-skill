// Flat-Vector-in-3D Core Materials, Math, Geometry & Disposal Utilities
// Part of the upgraded flat-vector-explainer plugin (HYBRID_3D_EXPLODED_VIEW mode).
// Matches lib.js palette C exactly: bright toon steps, bold #1A1A1E ink outlines, zero photorealism.
import * as THREE from '../../../vendor/three.module.js';

export const PAL = {
  // Exact HowThingsCompute / flat-vector-explainer palette
  bg: 0xF4F1EA,
  floor: 0xE4DCCB,
  deskTop: 0xEFEAE0,
  deskEdge: 0xD3C9B6,
  deskMat: 0xDCE8F2,
  skyBlue: 0xCFE8F6,
  xrayBlue: 0x1B3E61,
  xrayGrid: 0x4FD1E8,
  navy: 0x0E1A2B,
  steel: 0x16273B,
  steelLight: 0x1E3550,
  ink: 0x1A1A1E,
  white: 0xFFFFFF,
  cream: 0xFAF8F3,
  slate: 0x263B52,
  slateMid: 0x35506D,
  slateLight: 0x527193,
  blue: 0x3A7BD5,
  blueDark: 0x235291,
  moboBlue: 0x1E5080,
  moboLight: 0x2C679E,
  cyan: 0x4FD1E8,
  cyanBright: 0xA8F3FF,
  yellow: 0xFFD43B,
  orange: 0xF59F00,
  green: 0x3E9E63,
  greenLight: 0x5BAE6A,
  greenDark: 0x2B7347,
  red: 0xE04F5F,
  redDark: 0xB83242,
  purple: 0x7950F2,
  gray: 0xD2D8E0,
  grayDark: 0x8C9BAA,
};

// ---------- deterministic math & easing ----------
export const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
export const clamp01 = (v) => clamp(v, 0, 1);
export const lerp = (a, b, t) => a + (b - a) * clamp01(t);
export const lerpUnclamped = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp01((t - a) / Math.max(1e-6, b - a));

export function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * (3 - 2 * t);
}
export function easeOutCubic(t) {
  const x = 1 - clamp01(t);
  return 1 - x * x * x;
}
export function easeInOutCubic(t) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}
export function easeOutBack(t, overshoot = 1.35) {
  const x = clamp01(t);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2);
}
export function cubicBezier(t, p1x = 0.22, p1y = 1.0, p2x = 0.36, p2y = 1.0) {
  const clamped = clamp01(t);
  const cx = 3 * p1x, bx = 3 * (p2x - p1x) - cx, ax = 1 - cx - bx;
  const cy = 3 * p1y, by = 3 * (p2y - p1y) - cy, ay = 1 - cy - by;
  let u = clamped;
  for (let i = 0; i < 6; i++) {
    const x = ((ax * u + bx) * u + cx) * u - clamped;
    const dx = (3 * ax * u + 2 * bx) * u + cx;
    if (Math.abs(x) < 1e-5 || Math.abs(dx) < 1e-6) break;
    u -= x / dx;
  }
  u = clamp01(u);
  return ((ay * u + by) * u + cy) * u;
}
export function smoothNoise1D(x) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  const hash = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return (s - Math.floor(s)) * 2 - 1;
  };
  return hash(i) * (1 - u) + hash(i + 1) * u;
}
export function staggerProgress(globalT, index, count, spread = 0.42) {
  if (count <= 1) return clamp01(globalT);
  const span = Math.max(1e-5, 1 - spread);
  const offset = (index / (count - 1)) * spread;
  return clamp01((globalT - offset) / span);
}

// ---------- shared 3-step bright flat-vector toon ramp ----------
let _toonRamp = null;
export function getToonRamp() {
  if (_toonRamp) return _toonRamp;
  const data = new Uint8Array([
    190, 190, 190, 255,
    228, 228, 228, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  _toonRamp = tex;
  return tex;
}

/** Flat-vector toon material. Keep transparent=true permanently when animating opacity! */
export function toonMat(color, opts = {}) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: getToonRamp(),
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    depthWrite: opts.depthWrite ?? true,
  });
}

export function flatMat(color, opts = {}) {
  return new THREE.MeshBasicMaterial({
    color,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide,
    depthWrite: opts.depthWrite ?? true,
    toneMapped: false,
  });
}

/** Add crisp bold #1A1A1E ink edge lines to any mesh. */
export function addEdges(mesh, { threshold = 24, color = PAL.ink, opacity = 1, transparent = null } = {}) {
  const edges = new THREE.EdgesGeometry(mesh.geometry, threshold);
  const mat = new THREE.LineBasicMaterial({
    color,
    transparent: transparent ?? opacity < 1,
    opacity,
  });
  const lines = new THREE.LineSegments(edges, mat);
  lines.renderOrder = 2;
  lines.userData.baseOpacity = opacity;
  mesh.add(lines);
  return lines;
}

/** Add a flat-vector silhouette hull outline (BackSide expanded ink copy). */
export function addHull(mesh, scale = 1.038, color = PAL.ink, opacity = 1) {
  const mat = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide,
    transparent: true,
    opacity,
  });
  const hull = new THREE.Mesh(mesh.geometry, mat);
  hull.scale.setScalar(scale);
  hull.userData.baseOpacity = opacity;
  mesh.add(hull);
  return hull;
}

/** Create a flat-vector toon (or unlit flat) mesh with optional crisp ink edges. */
export function makeMesh(geo, color, opts = {}) {
  const mat = opts.flat ? flatMat(color, opts) : toonMat(color, opts);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.baseOpacity = opts.opacity ?? 1;
  if (opts.edges !== false) {
    addEdges(mesh, {
      threshold: opts.edgeThreshold ?? 24,
      color: opts.edgeColor ?? PAL.ink,
      opacity: opts.edgeOpacity ?? 1,
      transparent: opts.transparent ?? false,
    });
  }
  mesh.castShadow = opts.castShadow ?? false;
  mesh.receiveShadow = opts.receiveShadow ?? false;
  return mesh;
}

/** Geometry cache for repeated rounded boxes (reusable + memory efficient). */
const _geoCache = new Map();
export function roundBoxGeo(w, h, d, r = 0.08, bevel = 0.015, segs = 5, cache = false) {
  const key = cache ? `${w}|${h}|${d}|${r}|${bevel}|${segs}` : null;
  if (key && _geoCache.has(key)) return _geoCache.get(key);
  const hw = w / 2, hh = h / 2;
  const rr = Math.min(r, hw * 0.9, hh * 0.9);
  const s = new THREE.Shape();
  s.moveTo(-hw + rr, -hh);
  s.lineTo(hw - rr, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + rr);
  s.lineTo(hw, hh - rr);
  s.quadraticCurveTo(hw, hh, hw - rr, hh);
  s.lineTo(-hw + rr, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - rr);
  s.lineTo(-hw, -hh + rr);
  s.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.005, d - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: Math.max(1, Math.min(3, Math.floor(segs / 2))),
    curveSegments: segs,
  });
  geo.center();
  if (key) _geoCache.set(key, geo);
  return geo;
}

/** Set mesh + hull + child edge line opacities safely without Three.js transparency glitches. */
export function setGroupOpacity(obj, alpha) {
  const a = clamp01(alpha);
  obj.visible = a > 0.02;
  obj.traverse((ch) => {
    if (ch.material) {
      ch.material.transparent = true;
      ch.material.opacity = a * (ch.userData.baseOpacity ?? 1);
      if (ch.isMesh) ch.material.depthWrite = a > 0.45;
    }
  });
}

/** Flat-vector text badge texture baked onto 3D surfaces (CPU lid, chips, SSD, MCU). */
export function labelCanvasTex(text, {
  w = 256, h = 96, bg = '#1A1A1E', fg = '#FFFFFF', border = null, fontSize = 48, radius = 14, sub = null,
} = {}) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const c = cv.getContext('2d');
  c.clearRect(0, 0, w, h);
  c.fillStyle = bg;
  c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, radius); c.fill();
  if (border) {
    c.strokeStyle = border; c.lineWidth = 6; c.stroke();
  }
  c.fillStyle = fg;
  c.font = `900 ${fontSize}px Inter, sans-serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, w / 2, sub ? h * 0.40 : h / 2 + 2);
  if (sub) {
    c.fillStyle = '#4FD1E8';
    c.font = `900 ${Math.round(fontSize * 0.44)}px Inter, sans-serif`;
    c.fillText(sub, w / 2, h * 0.74);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Crisp flat-vector signal pulse sphere with outer halo ring. */
export function makePulseNode(radius = 0.08, color = PAL.cyan) {
  const g = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.70, 14, 14),
    flatMat(0xFFFFFF, { transparent: true, opacity: 1 })
  );
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 16, 16),
    flatMat(color, { transparent: true, opacity: 0.92 })
  );
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius * 1.15, radius * 1.50, 22),
    flatMat(color, { transparent: true, opacity: 0.85, side: THREE.DoubleSide })
  );
  g.add(shell, core, ring);
  g.userData = { shell, core, ring };
  return g;
}

/** Properly dispose geometries, materials, and textures owned by an Object3D subtree. */
export function disposeObject3D(root) {
  if (!root) return;
  const cached = new Set(_geoCache.values());
  const sharedRamp = _toonRamp;
  root.traverse((obj) => {
    if (obj.geometry && !cached.has(obj.geometry)) obj.geometry.dispose();
    const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
    for (const m of mats) {
      if (m.map) m.map.dispose();
      if (m.gradientMap && m.gradientMap !== sharedRamp) m.gradientMap.dispose();
      m.dispose();
    }
  });
}
