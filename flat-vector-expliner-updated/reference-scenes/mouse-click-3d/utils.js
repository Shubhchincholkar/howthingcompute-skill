// Flat-vector-in-3D helpers: deterministic easing (adapted from HowThingsCompute/engine3d/core/TransformUtils.js),
// 2/3-step toon materials, bold #1A1A1E ink EdgesGeometry outlines, and rounded extruded shapes.
import * as THREE from '../../vendor/three.module.js';

export const PAL = {
  bg: 0xF4F1EA,
  floor: 0xE4DCCB,
  deskTop: 0xEFEAE0,
  deskEdge: 0xD3C9B6,
  deskMat: 0xDCE8F2,
  skyBlue: 0xCFE8F6,
  xrayBlue: 0x1B3E61,
  xrayGrid: 0x4FD1E8,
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
export function beatWindow(t, start, fadeInEnd, fadeOutStart, end) {
  return smoothstep(start, fadeInEnd, t) * (1 - smoothstep(fadeOutStart, end, t));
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

// ---------- shared 3-step bright flat-vector toon ramp ----------
let _toonRamp = null;
export function getToonRamp() {
  if (_toonRamp) return _toonRamp;
  // Bright, cheerful flat steps — never murky dark!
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
  const mat = new THREE.MeshToonMaterial({
    color,
    gradientMap: getToonRamp(),
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    depthWrite: opts.depthWrite ?? true,
  });
  return mat;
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
export function addEdges(mesh, { threshold = 24, color = PAL.ink, opacity = 1 } = {}) {
  const edges = new THREE.EdgesGeometry(mesh.geometry, threshold);
  const mat = new THREE.LineBasicMaterial({
    color,
    transparent: opacity < 1,
    opacity,
  });
  const lines = new THREE.LineSegments(edges, mat);
  lines.renderOrder = 2;
  mesh.add(lines);
  return lines;
}

/** Add a flat-vector silhouette hull outline (BackSide expanded ink copy). */
export function addHull(mesh, scale = 1.045, color = PAL.ink, opacity = 1) {
  const mat = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide,
    transparent: opacity < 1,
    opacity,
  });
  const hull = new THREE.Mesh(mesh.geometry, mat);
  hull.scale.setScalar(scale);
  mesh.add(hull);
  return hull;
}

/** Helper to create a toon mesh with optional crisp ink edges. */
export function makeMesh(geo, color, opts = {}) {
  const mat = opts.flat ? flatMat(color, opts) : toonMat(color, opts);
  const mesh = new THREE.Mesh(geo, mat);
  if (opts.edges !== false) {
    addEdges(mesh, {
      threshold: opts.edgeThreshold ?? 24,
      color: opts.edgeColor ?? PAL.ink,
      opacity: opts.edgeOpacity ?? 1,
    });
  }
  mesh.castShadow = opts.castShadow ?? false;
  mesh.receiveShadow = opts.receiveShadow ?? false;
  return mesh;
}

/** Create a rounded rectangle ExtrudeGeometry centered around (0, 0, 0). */
export function roundBoxGeo(w, h, d, r = 0.08, bevel = 0.015, segs = 5) {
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
  return geo;
}

/** Set mesh + child edge line opacities cleanly (requires transparent=true on materials). */
export function setGroupOpacity(obj, alpha) {
  const a = clamp01(alpha);
  obj.visible = a > 0.015;
  obj.traverse((child) => {
    if (child.material) {
      child.material.opacity = a * (child.userData.baseOpacity ?? 1);
      if (child.isMesh) child.material.depthWrite = a > 0.35;
    }
  });
}

/** Flat-vector text badge texture for chips/labels baked onto 3D surfaces (PCB, CPU, Switch). */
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
    c.strokeStyle = border; c.lineWidth = 6;
    c.stroke();
  }
  c.fillStyle = fg;
  c.font = `900 ${fontSize}px Inter, sans-serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, w / 2, sub ? h * 0.41 : h / 2 + 2);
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

/** Flat glowing/crisp cyan pulse sphere with vector ring halo. */
export function makePulseNode(radius = 0.08, color = PAL.cyan) {
  const g = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.72, 16, 16),
    flatMat(0xFFFFFF, { transparent: true, opacity: 1 })
  );
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 18, 18),
    flatMat(color, { transparent: true, opacity: 0.92 })
  );
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius * 1.15, radius * 1.5, 24),
    flatMat(color, { transparent: true, opacity: 0.85, side: THREE.DoubleSide })
  );
  g.add(shell, core, ring);
  g.userData = { shell, core, ring };
  return g;
}
