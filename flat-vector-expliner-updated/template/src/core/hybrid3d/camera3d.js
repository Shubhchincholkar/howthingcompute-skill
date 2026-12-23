// Advanced Reusable Camera Rig for Hybrid 2D + 3D Flat-Vector Explainers.
// Supports CatmullRomCurve3 spline paths, orbit/dolly/pullback/topdown/isometric/flythrough/track modes,
// named targets, Object3D targets, explicit coordinates, smooth FOV ramps, and subtle depth-of-field cues.
import * as THREE from '../../../vendor/three.module.js';
import { clamp01, cubicBezier, lerp, smoothNoise1D } from './materials.js';

function toVec3(val, out, targets, t) {
  if (!val) return out.set(0, 0, 0);
  if (typeof val === 'string' && targets && targets.has(val)) {
    const entry = targets.get(val);
    if (typeof entry === 'function') return toVec3(entry(t), out, targets, t);
    if (entry.isObject3D) return entry.getWorldPosition(out);
    if (entry.isVector3) return out.copy(entry);
    return out.set(entry[0] || 0, entry[1] || 0, entry[2] || 0);
  }
  if (typeof val === 'function') return toVec3(val(t), out, targets, t);
  if (val.isObject3D) return val.getWorldPosition(out);
  if (val.isVector3) return out.copy(val);
  if (Array.isArray(val)) return out.set(val[0] || 0, val[1] || 0, val[2] || 0);
  return out.set(0, 0, 0);
}

export class CameraRig3D {
  constructor(waypoints = [], { breathing = 0.45, tension = 0.40 } = {}) {
    this.targets = new Map();
    this.breathing = breathing;
    this.tension = tension;
    this._pos = new THREE.Vector3();
    this._look = new THREE.Vector3();
    this._tmp = new THREE.Vector3();
    this.waypoints = [];
    this.posCurve = null;
    this.lookCurve = null;
    this.dynamicLook = false;
    if (waypoints.length) this.setPath(waypoints);
  }

  /** Register a named camera target (Vector3, [x,y,z], Object3D, or function(t)). */
  registerTarget(name, target) {
    this.targets.set(name, target);
    return this;
  }

  /** Load or replace a continuous spline path of waypoints. */
  setPath(waypoints, { tension = this.tension } = {}) {
    this.tension = tension;
    this.waypoints = [...waypoints].sort((a, b) => a.time - b.time);
    this.dynamicLook = this.waypoints.some(
      (w) => typeof w.lookAt === 'string' || typeof w.lookAt === 'function' || (w.lookAt && w.lookAt.isObject3D)
        || typeof w.target === 'string' || typeof w.target === 'function' || (w.target && w.target.isObject3D)
    );
    if (this.waypoints.length >= 2) {
      const pPts = this.waypoints.map((w) => toVec3(w.pos, new THREE.Vector3(), this.targets, w.time));
      const lPts = this.waypoints.map((w) => toVec3(w.lookAt ?? w.target, new THREE.Vector3(), this.targets, w.time));
      this.posCurve = new THREE.CatmullRomCurve3(pPts, false, 'catmullrom', tension);
      this.lookCurve = new THREE.CatmullRomCurve3(lPts, false, 'catmullrom', tension);
    } else {
      this.posCurve = null;
      this.lookCurve = null;
    }
    return this;
  }

  /** Build a preset orbit/dolly/pullback/topdown/isometric move as waypoints. */
  static presetMove({
    mode = 'orbit',
    target = [0, 0, 0],
    start = 0,
    end = 4,
    radius = 5.0,
    height = 2.4,
    startAngle = -0.35,
    endAngle = 0.65,
    fov = 42,
    endFov = null,
    endRadius = null,
    endHeight = null,
  } = {}) {
    const tgt = Array.isArray(target) ? target : [0, 0, 0];
    const [tx, ty, tz] = tgt;
    const f1 = endFov ?? fov;
    const r1 = endRadius ?? radius;
    const h1 = endHeight ?? height;
    const mk = (u, r, h, a, f, m) => ({
      time: lerp(start, end, u),
      pos: [tx + Math.sin(a) * r, ty + h, tz + Math.cos(a) * r],
      lookAt: target,
      fov: f,
      mode: m,
    });
    if (mode === 'dolly') {
      return [
        mk(0, radius, height, startAngle, fov, 'settle'),
        mk(1, r1, h1, endAngle, f1, 'macro'),
      ];
    }
    if (mode === 'pullback') {
      return [
        mk(0, radius, height, startAngle, fov, 'macro'),
        mk(1, r1, h1, endAngle, f1, 'settle'),
      ];
    }
    if (mode === 'topdown') {
      return [
        mk(0, Math.max(0.6, radius * 0.25), Math.max(radius, height * 1.8), startAngle, fov, 'settle'),
        mk(1, r1, h1, endAngle, f1, 'macro'),
      ];
    }
    if (mode === 'isometric') {
      const a = Math.PI * 0.25;
      return [
        mk(0, radius, radius * 0.78, startAngle || a - 0.15, fov, 'settle'),
        mk(1, r1, r1 * 0.72, endAngle || a + 0.12, f1, 'settle'),
      ];
    }
    // Smooth multi-point arc for orbit / flythrough
    const steps = 4;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      pts.push(mk(u, lerp(radius, r1, u), lerp(height, h1, u), lerp(startAngle, endAngle, u), lerp(fov, f1, u), i === 0 ? 'settle' : 'macro'));
    }
    return pts;
  }

  /** Apply deterministic interpolated camera pose & return active DoF metadata at timeSec. */
  update(camera, timeSec) {
    if (!this.waypoints.length) return { dof: 0, target: this._look };
    if (this.waypoints.length === 1) {
      const w = this.waypoints[0];
      toVec3(w.pos, this._pos, this.targets, timeSec);
      toVec3(w.lookAt ?? w.target, this._look, this.targets, timeSec);
      camera.position.copy(this._pos);
      camera.lookAt(this._look);
      if (w.fov && Math.abs(camera.fov - w.fov) > 0.02) {
        camera.fov = w.fov;
        camera.updateProjectionMatrix();
      }
      return { dof: w.depthOfField ?? 0, target: this._look };
    }

    const n = this.waypoints.length - 1;
    let segIdx = 0;
    while (segIdx < n - 1 && timeSec > this.waypoints[segIdx + 1].time) segIdx++;

    const w0 = this.waypoints[segIdx];
    const w1 = this.waypoints[segIdx + 1];
    const span = Math.max(1e-4, w1.time - w0.time);
    const localT = clamp01((timeSec - w0.time) / span);

    let eased;
    const mode = w1.mode || 'settle';
    if (mode === 'transit' || mode === 'flythrough') {
      eased = cubicBezier(localT, 0.65, 0.0, 0.35, 1.0);
    } else if (mode === 'macro' || mode === 'dolly') {
      eased = cubicBezier(localT, 0.25, 0.85, 0.35, 1.0);
    } else if (mode === 'linear' || mode === 'track') {
      eased = localT;
    } else {
      eased = cubicBezier(localT, 0.22, 0.61, 0.36, 1.0);
    }

    const u = clamp01((segIdx + eased) / n);
    this.posCurve.getPoint(u, this._pos);

    if (this.dynamicLook) {
      toVec3(w0.lookAt ?? w0.target, this._look, this.targets, timeSec);
      toVec3(w1.lookAt ?? w1.target, this._tmp, this.targets, timeSec);
      this._look.lerp(this._tmp, eased);
    } else {
      this.lookCurve.getPoint(u, this._look);
    }

    const b = this.breathing;
    const bx = smoothNoise1D(timeSec * 0.48) * 0.014 * b;
    const by = smoothNoise1D(timeSec * 0.62 + 19.3) * 0.011 * b;
    const bz = smoothNoise1D(timeSec * 0.41 + 47.1) * 0.008 * b;

    camera.position.set(this._pos.x + bx, this._pos.y + by, this._pos.z + bz);
    camera.lookAt(this._look);

    const fov0 = w0.fov ?? 42;
    const fov1 = w1.fov ?? 42;
    const nextFov = lerp(fov0, fov1, eased);
    if (Math.abs(camera.fov - nextFov) > 0.02) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }

    const dof = lerp(w0.depthOfField ?? 0, w1.depthOfField ?? 0, eased);
    return { dof, target: this._look, mode };
  }
}
