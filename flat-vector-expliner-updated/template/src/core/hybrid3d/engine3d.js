// Hybrid 2D + 3D Flat-Vector Engine Orchestrator (HYBRID_3D_EXPLODED_VIEW mode).
// Manages ONE reusable WebGLRenderer, bright studio lighting, blueprint grid, smooth background
// color transitions, optional transparent compositing onto the 2D explainer canvas, projected
// HowThingsCompute floating pill labels, branding badges, and resource disposal.
import * as THREE from '../../../vendor/three.module.js';
import {
  PAL, clamp, clamp01, lerp, smoothstep, easeOutBack as eob, disposeObject3D,
} from './materials.js';
import { CameraRig3D } from './camera3d.js';

export class Hybrid3DEngine {
  constructor(width, height, {
    alpha = false,
    background = PAL.bg,
    fov = 42,
    shadows = true,
  } = {}) {
    this.width = width;
    this.height = height;
    this.alpha = alpha;

    this.glCanvas = document.createElement('canvas');
    this.glCanvas.width = width;
    this.glCanvas.height = height;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.glCanvas,
      antialias: true,
      alpha,
      preserveDrawingBuffer: true,
    });
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping; // Preserves exact flat-vector brand colors!
    this.renderer.shadowMap.enabled = shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this._bgColor = new THREE.Color(background);
    if (!alpha) this.scene.background = this._bgColor;

    this.camera = new THREE.PerspectiveCamera(fov, width / height, 0.08, 70);
    this.cameraRig = new CameraRig3D();

    // Bright, cheerful flat-vector studio lighting (zero murky dark corners!)
    this.hemi = new THREE.HemisphereLight(0xFFFFFF, 0xDCE8F2, 1.45);
    this.scene.add(this.hemi);

    this.keyLight = new THREE.DirectionalLight(0xFFFDF8, 1.35);
    this.keyLight.position.set(5.5, 9.0, 6.5);
    this.keyLight.castShadow = shadows;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 25;
    this.keyLight.shadow.camera.left = -6;
    this.keyLight.shadow.camera.right = 6;
    this.keyLight.shadow.camera.top = 6;
    this.keyLight.shadow.camera.bottom = -6;
    this.keyLight.shadow.bias = -0.001;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xC9ECFF, 0.55);
    this.rimLight.position.set(-5.0, 3.0, -4.0);
    this.scene.add(this.rimLight);

    // Optional blueprint grid backdrop (fades cleanly during exploded/inside beats)
    this.gridBack = new THREE.GridHelper(26, 26, PAL.xrayGrid, 0x7ABED6);
    this.gridBack.rotation.x = Math.PI / 2;
    this.gridBack.position.set(0, 1.8, -5.0);
    this.gridBack.material.transparent = true;
    this.gridBack.material.opacity = 0;
    this.gridBack.visible = false;

    this.gridFloor = new THREE.GridHelper(26, 26, PAL.xrayGrid, 0x7ABED6);
    this.gridFloor.position.set(0, -0.50, 0);
    this.gridFloor.material.transparent = true;
    this.gridFloor.material.opacity = 0;
    this.gridFloor.visible = false;
    this.scene.add(this.gridBack, this.gridFloor);

    this._proj = new THREE.Vector3();
    this._wpos = new THREE.Vector3();
    this._cA = new THREE.Color();
    this._cB = new THREE.Color();
    this.objects = new Map();
  }

  /** Register a named ExplodedObject / Group into the scene and camera target registry. */
  add(name, objOrExploded, { pos = null, rot = null, scale = null } = {}) {
    const obj = objOrExploded.root || objOrExploded;
    if (pos) obj.position.set(pos[0], pos[1], pos[2]);
    if (rot) obj.rotation.set(rot[0], rot[1], rot[2]);
    if (scale != null) obj.scale.setScalar(scale);
    this.scene.add(obj);
    this.objects.set(name, objOrExploded);
    this.cameraRig.registerTarget(name, obj);
    if (objOrExploded.parts) {
      for (const [pid, pentry] of objOrExploded.parts) {
        this.cameraRig.registerTarget(`${name}.${pid}`, pentry.obj);
      }
    }
    return objOrExploded;
  }

  setBackgroundBlend(hexA, hexB, amount) {
    if (this.alpha) return;
    this._cA.setHex(hexA);
    this._cB.setHex(hexB);
    this._bgColor.copy(this._cA).lerp(this._cB, clamp01(amount));
    this.scene.background = this._bgColor;
  }

  setGridOpacity(alpha) {
    const a = clamp01(alpha);
    this.gridBack.visible = a > 0.01;
    this.gridFloor.visible = a > 0.01;
    this.gridBack.material.opacity = a;
    this.gridFloor.material.opacity = a * 0.72;
  }

  /** Project a 3D Object3D or Vector3 + offset into 2D canvas coordinates. */
  project(objOrPos, offset = [0, 0, 0]) {
    if (objOrPos && objOrPos.isObject3D) {
      objOrPos.getWorldPosition(this._wpos);
    } else if (Array.isArray(objOrPos)) {
      this._wpos.set(objOrPos[0], objOrPos[1], objOrPos[2]);
    } else if (objOrPos && objOrPos.isVector3) {
      this._wpos.copy(objOrPos);
    } else {
      return { x: -999, y: -999, visible: false };
    }
    this._wpos.x += offset[0] || 0;
    this._wpos.y += offset[1] || 0;
    this._wpos.z += offset[2] || 0;
    this._proj.copy(this._wpos).project(this.camera);
    return {
      x: (this._proj.x * 0.5 + 0.5) * this.width,
      y: (-this._proj.y * 0.5 + 0.5) * this.height,
      z: this._proj.z,
      visible: this._proj.z < 1 && this._proj.z > -1,
    };
  }

  /** Render the current 3D frame and composite cleanly onto a 2D canvas context. */
  renderTo(ctx2d, t, { labels = [], brandAlpha = 0, showOpeningTag = false, openingTagAlpha = 0, dof = 0 } = {}) {
    this.scene.updateMatrixWorld(true);
    this.renderer.render(this.scene, this.camera);
    ctx2d.drawImage(this.glCanvas, 0, 0, this.width, this.height);

    // Subtle optional edge vignette for controlled depth-of-field focus feel (zero slow shader blur!)
    if (dof > 0.02) {
      const grad = ctx2d.createRadialGradient(
        this.width / 2, this.height * 0.44, this.width * 0.28,
        this.width / 2, this.height * 0.44, Math.max(this.width, this.height) * 0.62
      );
      grad.addColorStop(0, 'rgba(14,26,43,0)');
      grad.addColorStop(1, `rgba(14,26,43,${(clamp01(dof) * 0.24).toFixed(3)})`);
      ctx2d.fillStyle = grad;
      ctx2d.fillRect(0, 0, this.width, this.height);
    }

    if (showOpeningTag && openingTagAlpha > 0.01) {
      drawTopSeriesTag(ctx2d, this.width, openingTagAlpha);
    }

    for (const lbl of labels) {
      const p = lbl.obj ? this.project(lbl.obj, lbl.offset) : lbl;
      if (lbl.obj && !p.visible) continue;
      drawFloatingPill(ctx2d, this.width, this.height, { ...lbl, x: p.x, y: p.y });
    }

    if (brandAlpha > 0.01) {
      drawBrandHeader(ctx2d, this.width, this.height, brandAlpha, t);
    }
  }

  /** Clean up WebGL resources when a scene is torn down. */
  dispose() {
    disposeObject3D(this.scene);
    this.renderer.dispose();
  }
}

// ── Shared HowThingsCompute 2D Flat-Vector Overlays (Exact Style Lock!) ─────
export function drawFloatingPill(ctx, W, H, lbl) {
  const safeBottom = W > H ? 785 : 1185; // Always strictly clear of captions!
  const sc = Math.min(1.08, eob(clamp(lbl.alpha)));
  const x = clamp(lbl.x, 165, W - 165);
  const y = clamp(lbl.y, 125, safeBottom);
  const size = lbl.size || (W > H ? 30 : 34);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  ctx.globalAlpha = clamp(lbl.alpha * 1.15);
  ctx.font = `900 ${size}px Inter`;
  const tw = ctx.measureText(lbl.text).width;
  const pw = tw + 46, ph = size + 28, r = ph / 2;
  ctx.fillStyle = '#1A1A1E';
  ctx.beginPath(); ctx.roundRect(-pw / 2 + 5, -ph / 2 + 6, pw, ph, r); ctx.fill();
  ctx.fillStyle = lbl.bg || '#FFFFFF';
  ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, r); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = lbl.border || '#1A1A1E'; ctx.stroke();
  ctx.fillStyle = lbl.fg || '#1A1A1E';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(lbl.text, 0, 2);
  ctx.restore();
}

export function drawTopSeriesTag(ctx, W, alpha = 1, text = 'HOWTHINGSCOMPUTE') {
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(W / 2, W > H_APPROX(W) ? 74 : 132);
  ctx.font = '900 32px Inter';
  const tw = ctx.measureText(text).width;
  const pw = tw + 48, ph = 62;
  ctx.fillStyle = '#1A1A1E';
  ctx.beginPath(); ctx.roundRect(-pw / 2 + 5, -ph / 2 + 5, pw, ph, 31); ctx.fill();
  ctx.fillStyle = '#FFD43B';
  ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, 31); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#1A1A1E'; ctx.stroke();
  ctx.fillStyle = '#1A1A1E'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 2);
  ctx.restore();
}
function H_APPROX(w) { return w > 1200 ? 1080 : 1920; }

export function drawBrandHeader(ctx, W, H, alpha, t, {
  series = 'HOWTHINGSCOMPUTE',
  tagline = 'INSIDE TECHNOLOGY · EXPLAINED',
} = {}) {
  if (alpha <= 0.01) return;
  const sc = Math.min(1.06, eob(clamp(alpha)));
  const isWide = W > H;
  ctx.save();
  ctx.translate(W / 2, isWide ? 145 : 295);
  ctx.globalAlpha = clamp(alpha);

  ctx.save();
  ctx.rotate(t * 0.45);
  ctx.setLineDash([22, 18]); ctx.strokeStyle = '#4FD1E8'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(0, 0, (isWide ? 90 : 118) * sc, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  ctx.save(); ctx.scale(sc, sc);
  ctx.font = `900 ${isWide ? 44 : 54}px Inter`;
  const tw = ctx.measureText(series).width, pw = tw + 72, ph = isWide ? 82 : 98;
  ctx.fillStyle = '#1A1A1E'; ctx.beginPath(); ctx.roundRect(-pw / 2 + 8, -ph / 2 + 9, pw, ph, ph / 2); ctx.fill();
  ctx.fillStyle = '#FFD43B'; ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2); ctx.fill();
  ctx.lineWidth = 8; ctx.strokeStyle = '#1A1A1E'; ctx.stroke();
  ctx.fillStyle = '#1A1A1E'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(series, 0, 2);
  ctx.restore();

  ctx.save(); ctx.translate(0, isWide ? 70 : 88); ctx.scale(sc, sc);
  ctx.font = `900 ${isWide ? 24 : 30}px Inter`;
  const stw = ctx.measureText(tagline).width, spw = stw + 52, sph = isWide ? 48 : 58;
  ctx.fillStyle = '#1A1A1E'; ctx.beginPath(); ctx.roundRect(-spw / 2 + 5, -sph / 2 + 6, spw, sph, sph / 2); ctx.fill();
  ctx.fillStyle = '#0E1A2B'; ctx.beginPath(); ctx.roundRect(-spw / 2, -sph / 2, spw, sph, sph / 2); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#4FD1E8'; ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(tagline, 0, 1);
  ctx.restore();

  ctx.restore();
}

// Re-export convenience symbols for concise shot authoring
export { CameraRig3D } from './camera3d.js';
export { ExplodedObject, SignalFlow3D } from './exploded.js';
export * from './devices.js';
export { PAL, clamp, clamp01, lerp, smoothstep, easeInOutCubic, easeOutCubic, easeOutBack } from './materials.js';
