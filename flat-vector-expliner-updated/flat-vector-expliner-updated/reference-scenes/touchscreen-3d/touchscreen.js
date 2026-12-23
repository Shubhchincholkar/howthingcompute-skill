// Hero 3D Exploded Smartphone + Projected Capacitive Sensor Grid + Electric Field + Heatmap + Dual Fingers.
// Built cleanly on the upgraded flat-vector-explainer v2.0 hybrid3d/ core modules!
import * as THREE from '../../vendor/three.module.js';
import {
  PAL, toonMat, flatMat, makeMesh, addEdges, addHull, roundBoxGeo,
  labelCanvasTex, setGroupOpacity, clamp01, lerp, smoothstep, easeInOutCubic,
} from '../core/hybrid3d/materials.js';
import { ExplodedObject } from '../core/hybrid3d/exploded.js';

// Extra accents requested by prompt (orange, lime, peach finger)
const EXTRA = {
  orange: 0xFF8C42,
  lime: 0x7ED957,
  glassTint: 0xCBEFFF,
  skin: 0xF2C6A6,
  nail: 0xFFF7EE,
  pcbTeal: 0x2F9E78,
  flexGold: 0xFFD43B,
};

const NX = 7;   // columns (RX - cyan)
const NZ = 11;  // rows    (TX - orange)
const GRID_W = 1.80;
const GRID_D = 3.55;

function buildFingerMesh() {
  const g = new THREE.Group();
  // Oriented pointing straight DOWN along -Y, tilted slightly naturally in caller
  const shaft = makeMesh(new THREE.CylinderGeometry(0.24, 0.21, 1.55, 22), EXTRA.skin, {
    transparent: true, opacity: 1, edgeThreshold: 34, castShadow: true,
  });
  shaft.position.set(0, 0.88, 0);
  const tip = makeMesh(new THREE.SphereGeometry(0.21, 22, 18), EXTRA.skin, {
    transparent: true, opacity: 1, edgeThreshold: 40, castShadow: true,
  });
  tip.scale.set(1, 0.82, 1);
  tip.position.set(0, 0.14, 0);
  // Subtle cream fingernail cleanly mounted flush on front of fingertip (zero clipping!)
  const nail = makeMesh(roundBoxGeo(0.20, 0.24, 0.04, 0.09, 0.008, 4), EXTRA.nail, {
    transparent: true, opacity: 1, edgeThreshold: 28,
  });
  nail.position.set(0, 0.28, 0.228);
  nail.rotation.x = -0.06;
  // Crisp flat outline ring right around fingertip contact pad (highlights conductive coupling)
  const ringMat = flatMat(PAL.cyan, { transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.30, 28), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, 0.02, 0);

  const ring2Mat = flatMat(EXTRA.orange, { transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const ring2 = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.38, 28), ring2Mat);
  ring2.rotation.x = -Math.PI / 2;
  ring2.position.set(0, 0.015, 0);

  g.add(shaft, tip, nail, ring, ring2);
  g.userData = { ringMat, ring, ring2Mat, ring2 };
  return g;
}

export function buildTouchscreenAssembly() {
  const root = new THREE.Group();
  const phone = new ExplodedObject(root, 'phone');

  // ── Layer 0: Back Anodized Slate Chassis ──────────────────────────────────
  const chassisLayer = new THREE.Group();
  chassisLayer.position.set(0, -0.32, 0);
  const body = makeMesh(roundBoxGeo(2.44, 0.15, 4.56, 0.34, 0.025, 7), PAL.slate, {
    castShadow: true, receiveShadow: true, edgeThreshold: 24,
  });
  // Minimal flat-vector side buttons
  const sideBtn = makeMesh(roundBoxGeo(0.06, 0.06, 0.56, 0.02, 0.005, 2), PAL.blue, { edgeThreshold: 30 });
  sideBtn.position.set(1.23, 0, -0.65);
  const volBtn = makeMesh(roundBoxGeo(0.06, 0.06, 0.78, 0.02, 0.005, 2), PAL.slateLight, { edgeThreshold: 30 });
  volBtn.position.set(-1.23, 0, -0.75);
  // Subtle underside camera island accent
  const camBump = makeMesh(roundBoxGeo(0.84, 0.09, 0.88, 0.18, 0.012, 4), PAL.slateMid, { edgeThreshold: 26 });
  camBump.position.set(-0.56, -0.10, -1.52);
  chassisLayer.add(body, sideBtn, volBtn, camBump);
  root.add(chassisLayer);

  // ── Layer 1: Circuit Board & Hero Touch Controller IC ─────────────────────
  const pcbLayer = new THREE.Group();
  pcbLayer.position.set(0, -0.14, 0);
  const pcbBoard = makeMesh(roundBoxGeo(2.16, 0.07, 4.18, 0.24, 0.01, 6), EXTRA.pcbTeal, { edgeThreshold: 24 });
  pcbLayer.add(pcbBoard);

  // Battery zone slab (warm yellow accent)
  const battery = makeMesh(roundBoxGeo(1.72, 0.065, 1.95, 0.12, 0.008, 4), PAL.yellow, { edgeThreshold: 24 });
  battery.position.set(0, 0.055, -0.68);
  const batLbl = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.42),
    new THREE.MeshBasicMaterial({ map: labelCanvasTex('BATTERY', { w: 256, h: 96, bg: '#1A1A1E', fg: '#FFD43B', fontSize: 46 }) })
  );
  batLbl.rotation.x = -Math.PI / 2; batLbl.position.set(0, 0.105, -0.68);
  pcbLayer.add(battery, batLbl);

  // Hero Touch Controller IC chip
  const touchIcGroup = new THREE.Group();
  touchIcGroup.position.set(0, 0.075, 1.15);
  const icBody = makeMesh(roundBoxGeo(0.76, 0.085, 0.76, 0.06, 0.008, 3), PAL.slate, { edgeThreshold: 22 });
  const icLbl = new THREE.Mesh(
    new THREE.PlaneGeometry(0.66, 0.66),
    new THREE.MeshBasicMaterial({
      map: labelCanvasTex('TOUCH', { w: 256, h: 256, bg: '#1A1A1E', fg: '#FFD43B', border: '#4FD1E8', fontSize: 64, sub: 'CTRL IC' }),
    })
  );
  icLbl.rotation.x = -Math.PI / 2; icLbl.position.set(0, 0.060, 0);
  const icGlowMat = flatMat(PAL.cyan, { transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const icGlowRing = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.58, 32), icGlowMat);
  icGlowRing.rotation.x = -Math.PI / 2; icGlowRing.position.set(0, 0.062, 0);
  touchIcGroup.add(icBody, icLbl, icGlowRing);

  // Gold flex-cable pins connecting Touch IC to sensor grid
  for (let i = 0; i < 6; i++) {
    const pin = makeMesh(new THREE.BoxGeometry(0.10, 0.04, 0.24), EXTRA.flexGold, { edges: false });
    pin.position.set(-0.45 + i * 0.18, 0.055, 1.72);
    pcbLayer.add(pin);
  }
  // Vector trace bars on PCB from Touch IC upward
  for (const tx of [-0.62, -0.25, 0.25, 0.62]) {
    const tr = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 0.015, 0.62),
      flatMat(PAL.cyan, { transparent: true, opacity: 0.72 })
    );
    tr.position.set(tx, 0.042, 1.52);
    pcbLayer.add(tr);
  }
  pcbLayer.add(touchIcGroup);
  root.add(pcbLayer);

  // ── Layer 2: Display Panel (Live Dynamic CanvasTexture!) ──────────────────
  const displayLayer = new THREE.Group();
  displayLayer.position.set(0, 0.04, 0);
  const dispSlab = makeMesh(roundBoxGeo(2.26, 0.06, 4.34, 0.26, 0.01, 6), PAL.slate, {
    transparent: true, opacity: 1, edgeThreshold: 24,
  });
  displayLayer.add(dispSlab);

  const scrCv = document.createElement('canvas');
  scrCv.width = 512; scrCv.height = 960;
  const sctx = scrCv.getContext('2d');
  const scrTex = new THREE.CanvasTexture(scrCv);
  scrTex.colorSpace = THREE.SRGBColorSpace;
  const screenMat = new THREE.MeshBasicMaterial({ map: scrTex, transparent: true, opacity: 1 });
  const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.10, 4.06), screenMat);
  screenPlane.rotation.x = -Math.PI / 2;
  // Clear dispSlab top face (0.03 + bevel 0.01 = 0.04) so vibrant colorful UI shines 100% unobstructed!
  screenPlane.position.set(0, 0.049, 0);
  displayLayer.add(screenPlane);
  root.add(displayLayer);

  // ── Layer 3: Transparent Capacitive Sensor Grid (TX Orange / RX Cyan!) ────
  const sensorLayer = new THREE.Group();
  sensorLayer.position.set(0, 0.20, 0);

  const filmMat = flatMat(EXTRA.glassTint, { transparent: true, opacity: 0.20, depthWrite: false });
  const film = new THREE.Mesh(roundBoxGeo(2.22, 0.025, 4.26, 0.25, 0.005, 6), filmMat);
  film.userData.baseOpacity = 0.20;
  addEdges(film, { color: PAL.cyan, threshold: 26, opacity: 0.85, transparent: true });
  sensorLayer.add(film);

  // Build orthogonal RX (cyan, vertical along Z) & TX (orange, horizontal along X) lines
  const gridGroup = new THREE.Group();
  gridGroup.position.set(0, 0.022, 0);
  const rxMats = [];
  for (let ix = 0; ix < NX; ix++) {
    const x = -GRID_W / 2 + (ix / (NX - 1)) * GRID_W;
    const mat = flatMat(PAL.cyan, { transparent: true, opacity: 0.65, depthWrite: false });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.014, GRID_D + 0.16), mat);
    bar.position.set(x, 0, 0);
    gridGroup.add(bar);
    rxMats.push({ mat, x });
  }
  const txMats = [];
  for (let iz = 0; iz < NZ; iz++) {
    const z = -GRID_D / 2 + (iz / (NZ - 1)) * GRID_D;
    const mat = flatMat(EXTRA.orange, { transparent: true, opacity: 0.62, depthWrite: false });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(GRID_W + 0.16, 0.012, 0.026), mat);
    bar.position.set(0, 0.004, z);
    gridGroup.add(bar);
    txMats.push({ mat, z });
  }

  // 77 individually glowing intersection nodes (drive scan wave + Gaussian heatmap!)
  const nodeGeo = new THREE.CylinderGeometry(0.072, 0.072, 0.026, 14);
  const nodeOutlineGeo = new THREE.RingGeometry(0.075, 0.105, 16);
  const nodes = [];
  for (let ix = 0; ix < NX; ix++) {
    for (let iz = 0; iz < NZ; iz++) {
      const x = -GRID_W / 2 + (ix / (NX - 1)) * GRID_W;
      const z = -GRID_D / 2 + (iz / (NZ - 1)) * GRID_D;
      const mat = flatMat(PAL.cyan, { transparent: true, opacity: 0.55, depthWrite: false });
      const mesh = new THREE.Mesh(nodeGeo, mat);
      mesh.position.set(x, 0.014, z);
      const ringMat = flatMat(PAL.white, { transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false });
      const ring = new THREE.Mesh(nodeOutlineGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, 0.018, 0);
      mesh.add(ring);
      gridGroup.add(mesh);
      nodes.push({ ix, iz, x, z, mesh, mat, ringMat });
    }
  }

  // Sweeping horizontal scan beam bar during Scene 4!
  const scanBarMat = flatMat(EXTRA.lime, { transparent: true, opacity: 0, depthWrite: false });
  const scanBar = new THREE.Mesh(new THREE.BoxGeometry(GRID_W + 0.34, 0.028, 0.14), scanBarMat);
  scanBar.position.set(0, 0.04, 0);
  gridGroup.add(scanBar);

  // Elegant subtle arched electric-field loops above the grid (NO lightning/sparks!)
  const fieldGroup = new THREE.Group();
  const fieldArcs = [];
  const arcCoords = [];
  for (let ix = 1; ix < NX - 1; ix++) {
    for (let iz = 2; iz < NZ - 2; iz++) {
      const x = -GRID_W / 2 + (ix / (NX - 1)) * GRID_W;
      const z = -GRID_D / 2 + (iz / (NZ - 1)) * GRID_D;
      arcCoords.push({ x, z, axis: (ix + iz) % 2 === 0 ? 'x' : 'z' });
    }
  }
  const dx = GRID_W / (NX - 1);
  const dz = GRID_D / (NZ - 1);
  for (const a of arcCoords) {
    const span = a.axis === 'x' ? dx * 0.85 : dz * 0.85;
    const p0 = new THREE.Vector3(a.axis === 'x' ? a.x - span / 2 : a.x, 0.02, a.axis === 'z' ? a.z - span / 2 : a.z);
    const p1 = new THREE.Vector3(a.x, 0.24, a.z);
    const p2 = new THREE.Vector3(a.axis === 'x' ? a.x + span / 2 : a.x, 0.02, a.axis === 'z' ? a.z + span / 2 : a.z);
    const mat = flatMat(a.axis === 'x' ? PAL.cyan : EXTRA.orange, { transparent: true, opacity: 0, depthWrite: false });
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p0, p1, p2]), 14, 0.013, 5, false), mat);
    fieldGroup.add(tube);
    fieldArcs.push({ tube, mat, x: a.x, z: a.z, baseColor: a.axis === 'x' ? PAL.cyan : EXTRA.orange });
  }
  gridGroup.add(fieldGroup);
  sensorLayer.add(gridGroup);
  root.add(sensorLayer);

  // ── Layer 4: Protective Glass Cover ───────────────────────────────────────
  const glassLayer = new THREE.Group();
  glassLayer.position.set(0, 0.34, 0);
  const glassMat = flatMat(EXTRA.glassTint, { transparent: true, opacity: 0.18, depthWrite: false });
  const glassSlab = new THREE.Mesh(roundBoxGeo(2.36, 0.055, 4.48, 0.30, 0.015, 7), glassMat);
  glassSlab.userData.baseOpacity = 0.18;
  addEdges(glassSlab, { color: PAL.ink, threshold: 26, opacity: 0.85, transparent: true });
  // Stylized crisp diagonal sheen stripes (classic flat-vector glass read!)
  const sheenMat = flatMat(PAL.white, { transparent: true, opacity: 0.34, depthWrite: false });
  const sheen1 = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 3.6), sheenMat);
  sheen1.rotation.set(-Math.PI / 2, 0, -0.42);
  sheen1.position.set(-0.35, 0.048, -0.2);
  sheen1.userData.baseOpacity = 0.34;
  const sheen2 = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 3.4), sheenMat.clone());
  sheen2.rotation.set(-Math.PI / 2, 0, -0.42);
  sheen2.position.set(0.05, 0.048, -0.15);
  sheen2.userData.baseOpacity = 0.24;
  // Tiny pill notch cutout at top of glass
  const notch = makeMesh(roundBoxGeo(0.56, 0.062, 0.14, 0.07, 0.005, 4), PAL.ink, { transparent: true, opacity: 0.85, edges: false });
  notch.position.set(0, 0.004, -1.96);
  glassLayer.add(glassSlab, sheen1, sheen2, notch);
  root.add(glassLayer);

  // ── Stylized Flat-Vector Conductive Fingers ───────────────────────────────
  const fingerA = buildFingerMesh();
  fingerA.rotation.set(0.28, -0.25, -0.22);
  root.add(fingerA);

  const fingerB = buildFingerMesh();
  fingerB.rotation.set(-0.24, 0.25, 0.20);
  fingerB.visible = false;
  root.add(fingerB);

  // Register aligned vertical explosion stack on ExplodedObject
  phone
    .addPart('chassis', chassisLayer, { offset: [0, -1.05, 0], order: 0 })
    .addPart('pcb', pcbLayer, { offset: [0, -0.35, 0], order: 1, label: 'TOUCH IC', labelOffset: [0.85, 0.08, 1.15], labelStyle: { bg: '#FFD43B', fg: '#1A1A1E', size: 30 } })
    .addPart('display', displayLayer, { offset: [0, 0.32, 0], order: 2, label: 'DISPLAY', labelOffset: [-1.18, 0.05, 0.4], labelStyle: { bg: '#3A7BD5', fg: '#FFFFFF', size: 30 } })
    .addPart('sensor', sensorLayer, { offset: [0, 1.05, 0], order: 3, label: 'SENSOR GRID', labelOffset: [1.08, 0.18, -0.85], labelStyle: { bg: '#4FD1E8', fg: '#1A1A1E', size: 32 } })
    .addPart('glass', glassLayer, { offset: [0, 1.92, 0], order: 4, fadeAtExplode: 0.28, label: 'GLASS', labelOffset: [-1.05, 0.12, -1.15], labelStyle: { bg: '#FFFFFF', fg: '#1A1A1E', size: 30 } });

  // Live CanvasTexture drawing helper for the colorful smartphone screen!
  function drawDisplay({ zoom = 1.0, showSubpixels = 0, touchPoints = [], ripple = 0, t = 0 } = {}) {
    const W = 512, H = 960;
    sctx.fillStyle = '#F4F1EA';
    sctx.fillRect(0, 0, W, H);

    // Top status bar
    sctx.fillStyle = '#1E3550';
    sctx.fillRect(0, 0, W, 64);
    sctx.fillStyle = '#FFFFFF';
    sctx.font = '900 24px Inter, sans-serif';
    sctx.textAlign = 'left'; sctx.textBaseline = 'middle';
    sctx.fillText('9:41', 36, 34);
    sctx.textAlign = 'right';
    sctx.fillStyle = '#4FD1E8';
    sctx.fillText('100%', W - 36, 34);

    // Colorful flat-vector photo/map card that zooms smoothly on pinch-to-zoom!
    sctx.save();
    sctx.beginPath(); sctx.roundRect(28, 96, W - 56, 620, 36); sctx.clip();
    sctx.translate(W / 2, 406);
    sctx.scale(zoom, zoom);

    // Cheerful sky + rolling teal/lime hills + orange sun + cyan river (flat-vector postcard!)
    sctx.fillStyle = '#CFE8F6';
    sctx.fillRect(-320, -400, 640, 800);
    sctx.fillStyle = '#FFD43B';
    sctx.beginPath(); sctx.arc(105, -145, 78, 0, Math.PI * 2); sctx.fill();
    sctx.fillStyle = '#5BAE6A';
    sctx.beginPath(); sctx.arc(-140, 145, 290, 0, Math.PI * 2); sctx.fill();
    sctx.fillStyle = '#7ED957';
    sctx.beginPath(); sctx.arc(145, 195, 250, 0, Math.PI * 2); sctx.fill();
    sctx.strokeStyle = '#4FD1E8'; sctx.lineWidth = 42; sctx.lineCap = 'round';
    sctx.beginPath(); sctx.moveTo(-40, 40); sctx.quadraticCurveTo(60, 160, -25, 340); sctx.stroke();
    // Crisp flat mountain peak badge in center
    sctx.fillStyle = '#3A7BD5';
    sctx.beginPath(); sctx.moveTo(-110, 40); sctx.lineTo(-10, -110); sctx.lineTo(95, 40); sctx.closePath(); sctx.fill();
    sctx.fillStyle = '#FFFFFF';
    sctx.beginPath(); sctx.moveTo(-44, -60); sctx.lineTo(-10, -110); sctx.lineTo(25, -60); sctx.closePath(); sctx.fill();
    // Stylized location pin
    sctx.fillStyle = '#FF8C42';
    sctx.beginPath(); sctx.arc(-10, -145, 26, 0, Math.PI * 2); sctx.fill();
    sctx.strokeStyle = '#1A1A1E'; sctx.lineWidth = 7; sctx.stroke();
    sctx.fillStyle = '#FFFFFF';
    sctx.beginPath(); sctx.arc(-10, -145, 10, 0, Math.PI * 2); sctx.fill();
    sctx.restore();

    // Card outline
    sctx.strokeStyle = '#1A1A1E'; sctx.lineWidth = 8;
    sctx.beginPath(); sctx.roundRect(28, 96, W - 56, 620, 36); sctx.stroke();

    // Optional subtle RGB sub-pixel grid overlay during Scene 1 ("invisible points between pixels")
    if (showSubpixels > 0.02) {
      sctx.save();
      sctx.globalAlpha = showSubpixels * 0.48;
      for (let gx = 44; gx < W - 44; gx += 28) {
        for (let gy = 112; gy < 700; gy += 28) {
          sctx.fillStyle = '#FF5C5C'; sctx.fillRect(gx, gy, 6, 18);
          sctx.fillStyle = '#7ED957'; sctx.fillRect(gx + 7, gy, 6, 18);
          sctx.fillStyle = '#4FD1E8'; sctx.fillRect(gx + 14, gy, 6, 18);
        }
      }
      sctx.restore();
    }

    // Bottom app dock icons
    const dockCols = ['#4FD1E8', '#FF8C42', '#7ED957', '#FFD43B'];
    for (let i = 0; i < 4; i++) {
      const ix = 76 + i * 120, iy = 815;
      sctx.fillStyle = dockCols[i];
      sctx.beginPath(); sctx.roundRect(ix - 38, iy - 38, 76, 76, 22); sctx.fill();
      sctx.strokeStyle = '#1A1A1E'; sctx.lineWidth = 6; sctx.stroke();
    }

    // Crisp subtle touch ripples directly on screen
    for (const tp of touchPoints) {
      const px = W * (0.5 + tp.x / 2.08);
      const py = H * (0.5 + tp.z / 4.02);
      const r = 24 + (ripple > 0 ? ripple * 85 : Math.sin(t * 6) * 6 + 18);
      sctx.strokeStyle = 'rgba(79,209,232,0.88)';
      sctx.lineWidth = 8;
      sctx.beginPath(); sctx.arc(px, py, r, 0, Math.PI * 2); sctx.stroke();
    }

    scrTex.needsUpdate = true;
  }
  drawDisplay({});

  const cCyan = new THREE.Color(PAL.cyan);
  const cLime = new THREE.Color(EXTRA.lime);
  const cYellow = new THREE.Color(PAL.yellow);
  const cOrange = new THREE.Color(EXTRA.orange);
  const cTmp = new THREE.Color();

  /**
   * Update entire scientific capacitive sensing simulation deterministically.
   */
  function updateState({
    explode = 0,
    glassOpacity = null,
    displayOpacity = 1.0,
    fieldAlpha = 0,
    scanProgress = -1,    // 0..1 sweeps TX rows sequentially
    heatmapAlpha = 0,
    touches = [],         // [{ x, z, strength, hover }]
    icGlow = 0,
    zoom = 1.0,
    showSubpixels = 0,
    ripple = 0,
    t = 0,
  } = {}) {
    phone.setExplode(explode, { spread: 0.22 });
    if (glassOpacity != null) setGroupOpacity(glassLayer, glassOpacity);
    setGroupOpacity(displayLayer, displayOpacity);

    // Position Finger A & optional Finger B directly relative to glass/sensor top surface!
    const contactY = glassLayer.visible && glassLayer.position.y > sensorLayer.position.y + 0.08
      ? (glassLayer.position.y + 0.03)
      : (sensorLayer.position.y + 0.14);

    if (touches[0]) {
      const f0 = touches[0];
      fingerA.visible = (f0.alpha ?? 1) > 0.02;
      fingerA.position.set(f0.x, contactY + (f0.hover ?? 0), f0.z);
      const a0 = f0.alpha ?? 1;
      setGroupOpacity(fingerA, a0);
      const touchK = clamp01(1 - (f0.hover ?? 0) / 0.55) * a0;
      fingerA.userData.ringMat.opacity = touchK * 0.85;
      fingerA.userData.ring2Mat.opacity = touchK * 0.65 * (0.65 + 0.35 * Math.sin(t * 7));
    } else {
      fingerA.visible = false;
    }

    if (touches[1]) {
      const f1 = touches[1];
      fingerB.visible = (f1.alpha ?? 1) > 0.02;
      fingerB.position.set(f1.x, contactY + (f1.hover ?? 0), f1.z);
      const a1 = f1.alpha ?? 1;
      setGroupOpacity(fingerB, a1);
      const touchK = clamp01(1 - (f1.hover ?? 0) / 0.55) * a1;
      fingerB.userData.ringMat.opacity = touchK * 0.85;
      fingerB.userData.ring2Mat.opacity = touchK * 0.65 * (0.65 + 0.35 * Math.sin(t * 7 + 1.5));
    } else {
      fingerB.visible = false;
    }

    // Sequential scan bar along TX rows (Z axis)
    const scanning = scanProgress >= 0 && scanProgress <= 1;
    scanBarMat.opacity = scanning ? 0.82 : 0;
    const scanZ = -GRID_D / 2 + clamp01(scanProgress) * GRID_D;
    scanBar.position.z = scanZ;

    // Pulse TX / RX lines cleanly
    txMats.forEach((tx) => {
      const nearScan = scanning ? Math.max(0, 1 - Math.abs(tx.z - scanZ) / 0.42) : 0;
      let nearTouch = 0;
      for (const tp of touches) nearTouch = Math.max(nearTouch, Math.exp(-Math.pow((tx.z - tp.z) / 0.52, 2)) * (tp.strength ?? 1));
      tx.mat.opacity = clamp01(0.42 + nearScan * 0.55 + nearTouch * heatmapAlpha * 0.45);
    });
    rxMats.forEach((rx) => {
      let nearTouch = 0;
      for (const tp of touches) nearTouch = Math.max(nearTouch, Math.exp(-Math.pow((rx.x - tp.x) / 0.48, 2)) * (tp.strength ?? 1));
      rx.mat.opacity = clamp01(0.46 + nearTouch * heatmapAlpha * 0.48);
    });

    // Update all 77 intersection nodes (scan pulse + Gaussian Delta-C heatmap!)
    for (const nd of nodes) {
      let deltaC = 0;
      for (const tp of touches) {
        const d2 = (nd.x - tp.x) ** 2 + (nd.z - tp.z) ** 2;
        const g = Math.exp(-d2 / 0.44) * (tp.strength ?? 1);
        deltaC = Math.max(deltaC, g);
      }
      const scanHit = scanning ? Math.max(0, 1 - Math.abs(nd.z - scanZ) / 0.36) : 0;
      const hm = deltaC * heatmapAlpha;

      // Color ramp: Cyan (baseline) -> Lime -> Yellow -> Orange (peak Delta-C!)
      if (hm > 0.62) {
        cTmp.copy(cYellow).lerp(cOrange, clamp01((hm - 0.62) / 0.38));
      } else if (hm > 0.25) {
        cTmp.copy(cLime).lerp(cYellow, clamp01((hm - 0.25) / 0.37));
      } else if (hm > 0.04) {
        cTmp.copy(cCyan).lerp(cLime, clamp01((hm - 0.04) / 0.21));
      } else {
        cTmp.copy(cCyan);
      }
      if (scanHit > 0.35 && hm < 0.35) cTmp.lerp(cLime, scanHit * 0.65);

      nd.mat.color.copy(cTmp);
      nd.mat.opacity = clamp01(0.38 + scanHit * 0.55 + hm * 0.62);
      const lift = hm * 0.14 + scanHit * 0.03;
      nd.mesh.position.y = 0.014 + lift;
      const sc = 0.92 + hm * 0.85 + scanHit * 0.32;
      nd.mesh.scale.set(sc, 1 + hm * 1.4, sc);
      nd.ringMat.opacity = clamp01(hm * 0.85 + scanHit * 0.45);
      nd.ringMat.color.copy(hm > 0.5 ? cOrange : cCyan);
    }

    // Electric-field loops bend/dim subtly when conductive finger enters!
    for (const a of fieldArcs) {
      let disturb = 0;
      for (const tp of touches) {
        const d2 = (a.x - tp.x) ** 2 + (a.z - tp.z) ** 2;
        disturb = Math.max(disturb, Math.exp(-d2 / 0.65) * (tp.strength ?? 1));
      }
      a.mat.opacity = clamp01(fieldAlpha * (0.78 - disturb * 0.42));
      a.mat.color.setHex(disturb > 0.35 ? EXTRA.lime : a.baseColor);
      // Slight gentle shimmer + downward shunting right under finger
      const shimmer = 1 + 0.08 * Math.sin(t * 4.5 + a.x * 2 + a.z * 2);
      a.tube.scale.y = Math.max(0.28, (1 - disturb * 0.68) * shimmer);
    }

    // Touch IC pulse halo
    icGlowMat.opacity = clamp01(icGlow) * (0.55 + 0.35 * Math.sin(t * 10));
    icGlowRing.scale.setScalar(1 + 0.12 * Math.sin(t * 8) * clamp01(icGlow));

    // Update live smartphone screen texture
    drawDisplay({
      zoom,
      showSubpixels,
      touchPoints: touches.filter((tp) => (tp.hover ?? 0) < 0.18 && (tp.alpha ?? 1) > 0.3),
      ripple,
      t,
    });
  }

  return {
    phone,
    root,
    layers: { chassisLayer, pcbLayer, displayLayer, sensorLayer, glassLayer },
    touchIcGroup,
    fingerA,
    fingerB,
    updateState,
    // Convert grid coords (-GRID_W/2..+GRID_W/2) into clean human X/Y integers for coordinate HUD!
    toPixelCoords(x, z) {
      return {
        px: Math.round(((x + GRID_W / 2) / GRID_W) * 100),
        py: Math.round(((z + GRID_D / 2) / GRID_D) * 200),
      };
    },
  };
}
