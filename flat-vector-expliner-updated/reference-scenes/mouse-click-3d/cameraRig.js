// Continuous single-take CatmullRomCurve3 camera director (adapted from HowThingsCompute/engine3d/core/CameraDirector.js).
// Zero hard cuts: smooth eased trajectories with subtle deterministic floating-camera drift.
import * as THREE from '../../vendor/three.module.js';
import { clamp01, cubicBezier, lerp, smoothNoise1D } from './utils.js';

export class CameraDirector {
  /**
   * @param {Array<{time:number, pos:number[], lookAt:number[], fov?:number, mode?:'transit'|'settle'|'macro'}>} waypoints
   */
  constructor(waypoints, { breathing = 0.55, tension = 0.42 } = {}) {
    this.waypoints = [...waypoints].sort((a, b) => a.time - b.time);
    this.breathing = breathing;
    this.posCurve = new THREE.CatmullRomCurve3(
      this.waypoints.map((w) => new THREE.Vector3(...w.pos)),
      false,
      'catmullrom',
      tension
    );
    this.lookCurve = new THREE.CatmullRomCurve3(
      this.waypoints.map((w) => new THREE.Vector3(...w.lookAt)),
      false,
      'catmullrom',
      tension
    );
    this._pos = new THREE.Vector3();
    this._look = new THREE.Vector3();
  }

  update(camera, timeSec) {
    const n = this.waypoints.length - 1;
    if (n <= 0) return;

    let segIdx = 0;
    while (segIdx < n - 1 && timeSec > this.waypoints[segIdx + 1].time) segIdx++;

    const w0 = this.waypoints[segIdx];
    const w1 = this.waypoints[segIdx + 1];
    const span = Math.max(1e-4, w1.time - w0.time);
    const localT = clamp01((timeSec - w0.time) / span);

    let eased;
    if (w1.mode === 'transit') {
      eased = cubicBezier(localT, 0.65, 0.0, 0.35, 1.0);
    } else if (w1.mode === 'macro') {
      eased = cubicBezier(localT, 0.25, 0.85, 0.35, 1.0);
    } else if (w1.mode === 'linear') {
      eased = localT;
    } else {
      eased = cubicBezier(localT, 0.22, 0.61, 0.36, 1.0);
    }

    const u = clamp01((segIdx + eased) / n);
    this.posCurve.getPoint(u, this._pos);
    this.lookCurve.getPoint(u, this._look);

    const b = this.breathing;
    const bx = smoothNoise1D(timeSec * 0.48) * 0.014 * b;
    const by = smoothNoise1D(timeSec * 0.62 + 19.3) * 0.011 * b;
    const bz = smoothNoise1D(timeSec * 0.41 + 47.1) * 0.008 * b;

    camera.position.set(this._pos.x + bx, this._pos.y + by, this._pos.z + bz);
    camera.lookAt(this._look);

    const fov0 = w0.fov ?? 40;
    const fov1 = w1.fov ?? 40;
    const nextFov = lerp(fov0, fov1, eased);
    if (Math.abs(camera.fov - nextFov) > 0.02) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }
  }
}
