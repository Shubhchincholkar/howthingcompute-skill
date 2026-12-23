// Reusable Exploded-View Assembly Controller & 3D Signal Flow System.
// Works with any device or custom Three.js group: staggered separation, reassembly,
// opacity fading (hull + edges safe), highlighting, anchors, and animated pulse packets.
import * as THREE from '../../../vendor/three.module.js';
import {
  PAL, flatMat, makePulseNode, clamp01, easeInOutCubic, staggerProgress, setGroupOpacity,
} from './materials.js';

export class ExplodedObject {
  constructor(root, name = 'object') {
    this.root = root || new THREE.Group();
    this.name = name;
    this.parts = new Map();
    this.ordered = [];
    this._wpos = new THREE.Vector3();
    this._baseRot = this.root.rotation.clone();
  }

  /**
   * Register a named internal component layer.
   * @param {string} id
   * @param {THREE.Object3D} obj
   * @param {{offset?:number[], rot?:number[], order?:number, label?:string, labelOffset?:number[], labelStyle?:object, fadeAtExplode?:number}} cfg
   */
  addPart(id, obj, cfg = {}) {
    const entry = {
      id,
      obj,
      basePos: obj.position.clone(),
      baseRot: obj.rotation.clone(),
      offset: new THREE.Vector3(...(cfg.offset || [0, 0, 0])),
      rot: new THREE.Vector3(...(cfg.rot || [0, 0, 0])),
      order: cfg.order ?? this.ordered.length,
      label: cfg.label || null,
      labelOffset: cfg.labelOffset || [0, 0.35, 0],
      labelStyle: cfg.labelStyle || {},
      fadeAtExplode: cfg.fadeAtExplode ?? null,
    };
    this.parts.set(id, entry);
    this.ordered.push(entry);
    this.ordered.sort((a, b) => a.order - b.order);
    return this;
  }

  getPart(id) {
    return this.parts.get(id)?.obj || null;
  }

  /**
   * Animate exploded separation / reassembly.
   * @param {number} amount 0 = assembled, 1 = fully exploded
   * @param {{spread?:number, overrides?:Record<string,number>}} opts
   */
  setExplode(amount, { spread = 0.25, overrides = null } = {}) {
    const g = clamp01(amount);
    const n = this.ordered.length;
    this.ordered.forEach((p, idx) => {
      const local = spread > 0 ? staggerProgress(g, idx, n, spread) : g;
      const mult = overrides && overrides[p.id] !== undefined ? overrides[p.id] : 1.0;
      const e = easeInOutCubic(local) * mult;
      p.obj.position.copy(p.basePos).addScaledVector(p.offset, e);
      p.obj.rotation.set(
        p.baseRot.x + p.rot.x * e,
        p.baseRot.y + p.rot.y * e,
        p.baseRot.z + p.rot.z * e
      );
      if (p.fadeAtExplode != null) {
        const fade = 1 - e * (1 - p.fadeAtExplode);
        setGroupOpacity(p.obj, fade);
      }
    });
    return this;
  }

  /** Set uniform opacity of a specific component layer (or whole object if id omitted). */
  setPartOpacity(id, alpha) {
    const target = id ? this.parts.get(id)?.obj : this.root;
    if (target) setGroupOpacity(target, alpha);
    return this;
  }

  /** Highlight one component with emissive tint pulse + optional scale pop. */
  highlight(id, intensity = 0, { color = PAL.cyan, scalePop = 0.08, time = 0 } = {}) {
    const p = this.parts.get(id);
    if (!p) return this;
    const k = clamp01(intensity);
    const pulse = k * (0.72 + 0.28 * Math.sin(time * 9.5));
    p.obj.traverse((ch) => {
      if (ch.isMesh && ch.material && 'emissive' in ch.material && ch.material.emissive) {
        ch.material.emissive.setHex(color);
        ch.material.emissiveIntensity = pulse * 0.55;
      }
    });
    if (scalePop) p.obj.scale.setScalar(1 + k * scalePop);
    return this;
  }

  /** Smooth turntable rotation around Y (or custom axis offset). */
  setSpin(radY = 0, radX = 0) {
    this.root.rotation.set(this._baseRot.x + radX, this._baseRot.y + radY, this._baseRot.z);
    return this;
  }

  /** World-space position of a component layer (for camera tracking or floating 2D labels). */
  getWorldAnchor(id, offset = [0, 0, 0], out = new THREE.Vector3()) {
    const obj = id ? this.parts.get(id)?.obj || this.root : this.root;
    obj.getWorldPosition(out);
    out.x += offset[0]; out.y += offset[1]; out.z += offset[2];
    return out;
  }

  /** Collect floating pill label descriptors for all parts that specify `label`. */
  collectLabels(weights = {}) {
    const out = [];
    for (const p of this.ordered) {
      if (!p.label) continue;
      const alpha = weights[p.id] ?? 0;
      if (alpha <= 0.02) continue;
      out.push({
        text: p.label,
        obj: p.obj,
        offset: p.labelOffset,
        alpha,
        ...p.labelStyle,
      });
    }
    return out;
  }
}

/** Animated 3D Signal Path & Packet System (USB data, PCB traces, network hops, bus lines). */
export class SignalFlow3D {
  constructor(parent) {
    this.group = new THREE.Group();
    if (parent) parent.add(this.group);
    this.paths = new Map();
    this._tmp = new THREE.Vector3();
  }

  addPath(id, points, {
    color = PAL.cyan,
    coreColor = PAL.cyanBright,
    outerColor = PAL.blue,
    radius = 0.055,
    packetCount = 5,
    packetRadius = 0.08,
    packetColors = [PAL.cyan, PAL.yellow],
    speed = 0.72,
    translucentOuter = true,
  } = {}) {
    const curve = new THREE.CatmullRomCurve3(
      points.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p)))
    );

    const outerMat = flatMat(outerColor, { transparent: true, opacity: 1, depthWrite: true });
    const outerMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 52, radius, 10, false), outerMat);
    const coreMat = flatMat(coreColor || color, { transparent: true, opacity: 0, depthWrite: false });
    const coreMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 52, radius * 0.52, 8, false), coreMat);
    this.group.add(outerMesh, coreMesh);

    const packets = [];
    for (let i = 0; i < packetCount; i++) {
      const node = makePulseNode(packetRadius, packetColors[i % packetColors.length]);
      node.visible = false;
      this.group.add(node);
      packets.push(node);
    }

    const path = { id, curve, outerMesh, outerMat, coreMesh, coreMat, packets, speed, translucentOuter };
    this.paths.set(id, path);
    return path;
  }

  /** Update all paths deterministically at time t. */
  update(t, camera, { active = {}, xray = {} } = {}) {
    for (const [id, p] of this.paths) {
      const flow = clamp01(active[id] ?? 0);
      const xr = clamp01(xray[id] ?? 0);
      if (p.translucentOuter) {
        p.outerMat.opacity = 1 - xr * 0.72;
        p.outerMat.depthWrite = p.outerMat.opacity > 0.5;
      }
      p.coreMat.opacity = Math.max(xr * 0.92, flow * 0.45);
      p.packets.forEach((pkt, i) => {
        pkt.visible = flow > 0.03;
        if (!pkt.visible) return;
        const u = ((t * p.speed) + i / p.packets.length) % 1;
        p.curve.getPointAt(u, pkt.position);
        if (camera) pkt.lookAt(camera.position);
        const sc = (0.85 + 0.30 * Math.sin(u * Math.PI)) * flow;
        pkt.scale.setScalar(sc);
      });
    }
  }

  /** Get a world position along a registered path (for follow-signal camera tracking!). */
  pointAt(id, u, out = new THREE.Vector3()) {
    const p = this.paths.get(id);
    if (!p) return out.set(0, 0, 0);
    return p.curve.getPointAt(clamp01(u), out);
  }
}
