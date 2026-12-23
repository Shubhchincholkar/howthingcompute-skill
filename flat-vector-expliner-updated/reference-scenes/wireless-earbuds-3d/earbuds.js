// How Do Wireless Earbuds Receive Music Without Wires? — Complete Flat-Vector 3D Scene Module.
// Built on the upgraded flat-vector-explainer v2.0 plugin (Three.js + toon ramp + crisp #1A1A1E ink edges).
import * as THREE from '../../vendor/three.module.js';
import {
  PAL, toonMat, flatMat, makeMesh, addEdges, addHull, roundBoxGeo,
  labelCanvasTex, setGroupOpacity, clamp01, lerp,
  easeInOutCubic, smoothstep,
} from '../core/hybrid3d/materials.js';
import { ExplodedObject } from '../core/hybrid3d/exploded.js';

// Exact 2D flat-vector canvas texture for the smartphone music player UI (animated every frame!)
function createMusicScreenCanvas() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 960;
  const c = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  function draw(t, { waveAmp = 1.0, breaking = 0.0, playPulse = 0.0 } = {}) {
    c.clearRect(0, 0, 512, 960);

    // Bright clean app background
    c.fillStyle = '#0E1A2B';
    c.beginPath(); c.roundRect(0, 0, 512, 960, 44); c.fill();

    // Inner bright screen panel
    c.fillStyle = '#F4F1EA';
    c.beginPath(); c.roundRect(14, 14, 484, 932, 34); c.fill();

    // Status bar
    c.fillStyle = '#1B3E61';
    c.beginPath(); c.roundRect(30, 30, 452, 54, 24); c.fill();
    c.fillStyle = '#FFFFFF';
    c.font = '900 24px Inter, sans-serif';
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText('9:41', 56, 58);
    // Tiny Bluetooth icon pill
    c.fillStyle = '#4FD1E8';
    c.beginPath(); c.roundRect(318, 41, 140, 32, 16); c.fill();
    c.fillStyle = '#0E1A2B';
    c.font = '900 18px Inter, sans-serif';
    c.textAlign = 'center';
    c.fillText('BT AUDIO', 388, 58);

    // Album art card (bold flat vector geometric disc & notes)
    c.fillStyle = '#1B3E61';
    c.beginPath(); c.roundRect(42, 108, 428, 350, 30); c.fill();
    c.lineWidth = 8; c.strokeStyle = '#1A1A1E'; c.stroke();

    // Concentric sky / cyan / yellow rings
    const cx = 256, cy = 283;
    const pulse = 1 + 0.04 * Math.sin(t * 7.2) + playPulse * 0.08;
    c.save();
    c.translate(cx, cy);
    c.scale(pulse, pulse);
    c.fillStyle = '#4FD1E8';
    c.beginPath(); c.arc(0, 0, 128, 0, Math.PI * 2); c.fill();
    c.lineWidth = 7; c.strokeStyle = '#1A1A1E'; c.stroke();

    c.fillStyle = '#FFD43B';
    c.beginPath(); c.arc(0, 0, 82, 0, Math.PI * 2); c.fill();
    c.stroke();

    c.fillStyle = '#FF8C42';
    c.beginPath(); c.arc(0, 0, 38, 0, Math.PI * 2); c.fill();
    c.stroke();

    c.fillStyle = '#FFFFFF';
    c.beginPath(); c.arc(0, 0, 12, 0, Math.PI * 2); c.fill();
    c.restore();

    // Song title bar
    c.fillStyle = '#1A1A1E';
    c.font = '900 32px Inter, sans-serif';
    c.textAlign = 'center';
    c.fillText('WIRELESS BEAT', 256, 514);
    c.fillStyle = '#3A7BD5';
    c.font = '900 20px Inter, sans-serif';
    c.fillText('STREAMING · 2.4 GHz', 256, 550);

    // Vibrant animated waveform bars (shrink/fragment gently as digital data breaks out in Scene 2!)
    const barCount = 19;
    const barColors = ['#4FD1E8', '#3A7BD5', '#FFD43B', '#7ED957', '#FF8C42'];
    const totalW = 412;
    const startX = 50;
    const step = totalW / barCount;
    const wy = 660;
    for (let i = 0; i < barCount; i++) {
      const k = i / (barCount - 1);
      const env = Math.sin(k * Math.PI);
      const h = (26 + 108 * env * (0.45 + 0.55 * Math.abs(Math.sin(t * 6.5 + i * 0.58)))) * waveAmp;
      const bw = step * 0.62;
      const bx = startX + i * step + (step - bw) / 2;
      const fragOffset = breaking * (i % 2 === 0 ? -1 : 1) * 18;
      c.fillStyle = barColors[i % barColors.length];
      c.strokeStyle = '#1A1A1E';
      c.lineWidth = 4;
      if (breaking > 0.25) {
        // Draw segmented chunk blocks to echo analog->digital packetization
        const blocks = Math.max(2, Math.round(h / 22));
        for (let b = 0; b < blocks; b++) {
          const by = wy - h / 2 + b * 22 + fragOffset * (b / blocks);
          c.beginPath(); c.roundRect(bx, by, bw, 16, 4); c.fill(); c.stroke();
        }
      } else {
        c.beginPath(); c.roundRect(bx, wy - h / 2, bw, h, 8); c.fill(); c.stroke();
      }
    }

    // Scrub bar
    c.fillStyle = '#D2D8E0';
    c.beginPath(); c.roundRect(48, 766, 416, 16, 8); c.fill();
    c.lineWidth = 4; c.strokeStyle = '#1A1A1E'; c.stroke();
    const prog = 0.28 + 0.45 * ((t * 0.08) % 1);
    c.fillStyle = '#4FD1E8';
    c.beginPath(); c.roundRect(48, 766, 416 * prog, 16, 8); c.fill();
    c.fillStyle = '#FFD43B';
    c.beginPath(); c.arc(48 + 416 * prog, 774, 15, 0, Math.PI * 2); c.fill();
    c.stroke();

    // Transport buttons
    const btnY = 858;
    // Play circle
    c.fillStyle = '#FFD43B';
    c.beginPath(); c.arc(256, btnY, 44, 0, Math.PI * 2); c.fill();
    c.lineWidth = 6; c.strokeStyle = '#1A1A1E'; c.stroke();
    c.fillStyle = '#1A1A1E';
    c.beginPath();
    c.moveTo(245, btnY - 18); c.lineTo(278, btnY); c.lineTo(245, btnY + 18); c.closePath();
    c.fill();

    // Prev / Next pills
    for (const sx of [136, 376]) {
      c.fillStyle = '#FFFFFF';
      c.beginPath(); c.arc(sx, btnY, 30, 0, Math.PI * 2); c.fill();
      c.lineWidth = 5; c.strokeStyle = '#1A1A1E'; c.stroke();
      c.fillStyle = '#1A1A1E';
      const dir = sx < 256 ? -1 : 1;
      c.beginPath();
      c.moveTo(sx + dir * 10, btnY);
      c.lineTo(sx - dir * 8, btnY - 11);
      c.lineTo(sx - dir * 8, btnY + 11);
      c.closePath();
      c.fill();
    }

    tex.needsUpdate = true;
  }

  draw(0);
  return { tex, draw };
}

// Helper: crisp flat-vector musical note (beam + heads or single eighth note)
function makeMusicNote(color = PAL.yellow, doubleNote = false) {
  const g = new THREE.Group();
  const headGeo = new THREE.SphereGeometry(0.11, 12, 10);
  const head = makeMesh(headGeo, color, { edges: false });
  head.scale.set(1.22, 0.88, 0.45);
  head.rotation.z = 0.25;
  g.add(head);

  // Dark ink silhouette rim behind head
  const rim = new THREE.Mesh(headGeo, flatMat(PAL.ink, { side: THREE.BackSide }));
  rim.scale.set(1.38, 1.04, 0.56);
  rim.rotation.z = 0.25;
  g.add(rim);

  const stemGeo = roundBoxGeo(0.045, 0.44, 0.04, 0.015, 0.005, 3);
  const stem = makeMesh(stemGeo, PAL.ink, { flat: true, edges: false });
  stem.position.set(0.10, 0.22, 0);
  g.add(stem);

  if (doubleNote) {
    const head2 = makeMesh(headGeo, color, { edges: false });
    head2.scale.set(1.22, 0.88, 0.45);
    head2.rotation.z = 0.25;
    head2.position.set(0.32, 0.08, 0);
    g.add(head2);
    const rim2 = new THREE.Mesh(headGeo, flatMat(PAL.ink, { side: THREE.BackSide }));
    rim2.scale.set(1.38, 1.04, 0.56);
    rim2.rotation.z = 0.25;
    rim2.position.set(0.32, 0.08, 0);
    g.add(rim2);
    const stem2 = makeMesh(stemGeo, PAL.ink, { flat: true, edges: false });
    stem2.position.set(0.42, 0.30, 0);
    g.add(stem2);
    const beam = makeMesh(roundBoxGeo(0.36, 0.085, 0.045, 0.02, 0.005, 3), color, { flat: true });
    beam.position.set(0.26, 0.46, 0);
    beam.rotation.z = 0.24;
    g.add(beam);
  } else {
    const flag = makeMesh(roundBoxGeo(0.18, 0.08, 0.045, 0.025, 0.005, 3), color, { flat: true });
    flag.position.set(0.18, 0.39, 0);
    flag.rotation.z = -0.38;
    g.add(flag);
  }
  return g;
}

// Helper: build a stylized flat-vector wireless earbud + crisp #1A1A1E silhouette hulls!
function buildEarbudUnit({ detailed = false, tint = 0xE6EDF5 } = {}) {
  const root = new THREE.Group();

  // Outer shell back half (smooth capsule head + rounded stem + bold ink hull!)
  const shellBack = new THREE.Group();
  const headGeo = new THREE.SphereGeometry(0.62, 24, 18, 0, Math.PI * 2, 0, Math.PI);
  const backHead = makeMesh(headGeo, tint, { transparent: true, opacity: 1, edges: false });
  backHead.scale.set(0.86, 0.90, 0.58);
  backHead.position.set(0, 0.36, -0.17);
  addHull(backHead, 1.052, PAL.ink, 1);
  shellBack.add(backHead);

  // Smooth stem back with bold ink outline
  const stemGeo = new THREE.CylinderGeometry(0.18, 0.145, 1.32, 18);
  const backStem = makeMesh(stemGeo, tint, { transparent: true, opacity: 1, edges: false });
  backStem.scale.set(1.0, 1.0, 0.62);
  backStem.position.set(0, -0.46, -0.09);
  backStem.rotation.z = 0.08;
  addHull(backStem, 1.075, PAL.ink, 1);
  shellBack.add(backStem);

  // Gold charging ring at bottom tip of stem
  const chgRing = makeMesh(new THREE.CylinderGeometry(0.15, 0.14, 0.12, 16), PAL.yellow, { transparent: true, opacity: 1, edges: false });
  chgRing.scale.set(1.0, 1.0, 0.72);
  chgRing.position.set(-0.055, -1.10, -0.02);
  chgRing.rotation.z = 0.08;
  addHull(chgRing, 1.08, PAL.ink, 1);
  shellBack.add(chgRing);

  // Front shell half (fades transparently during exploded view — hulls fade cleanly together!)
  const shellFront = new THREE.Group();
  const frontHead = makeMesh(headGeo, tint, { transparent: true, opacity: 1, edges: false });
  frontHead.scale.set(0.88, 0.91, 0.56);
  frontHead.position.set(0, 0.36, 0.15);
  addHull(frontHead, 1.052, PAL.ink, 1);
  shellFront.add(frontHead);

  // Crisp subtle seam band along the shell equator (never crosses the acoustic vent!)
  const headSeam = makeMesh(new THREE.TorusGeometry(0.615, 0.020, 8, 32), PAL.slateLight, { flat: true, edges: false, transparent: true, opacity: 0.78 });
  headSeam.position.set(0.0, 0.36, 0.15);
  headSeam.scale.set(0.88, 0.91, 1.0);
  shellFront.add(headSeam);

  const frontStem = makeMesh(stemGeo, tint, { transparent: true, opacity: 1, edges: false });
  frontStem.scale.set(1.02, 1.0, 0.58);
  frontStem.position.set(0, -0.46, 0.08);
  frontStem.rotation.z = 0.08;
  addHull(frontStem, 1.075, PAL.ink, 1);
  shellFront.add(frontStem);

  // Crisp dark acoustic vent grill slot on outer face
  const vent = makeMesh(roundBoxGeo(0.26, 0.07, 0.05, 0.025, 0.005, 3), PAL.navy, { transparent: true, opacity: 1 });
  vent.position.set(-0.10, 0.42, 0.49);
  shellFront.add(vent);

  // Subtle touch-stem capacitive stripe
  const touchStrip = makeMesh(roundBoxGeo(0.055, 0.48, 0.03, 0.02, 0.004, 3), PAL.slateLight, { flat: true, edges: false, transparent: true, opacity: 0.85 });
  touchStrip.position.set(-0.01, -0.35, 0.185);
  touchStrip.rotation.z = 0.08;
  shellFront.add(touchStrip);

  // Silicone ear tip nozzle extending right (+X) with crisp ink hull!
  const tipGroup = new THREE.Group();
  tipGroup.position.set(0.56, 0.36, 0.0);
  tipGroup.rotation.z = -Math.PI / 2;
  const collar = makeMesh(new THREE.CylinderGeometry(0.24, 0.28, 0.18, 20), PAL.navy, { transparent: true, opacity: 1 });
  const cushion = makeMesh(new THREE.SphereGeometry(0.32, 20, 14), 0x26C2E3, { transparent: true, opacity: 1, edges: false });
  cushion.scale.set(1.02, 0.80, 1.02);
  cushion.position.set(0, 0.18, 0);
  addHull(cushion, 1.065, PAL.ink, 1);
  const bore = makeMesh(new THREE.CylinderGeometry(0.11, 0.11, 0.32, 16), PAL.navy, { edges: false, transparent: true, opacity: 1 });
  bore.position.set(0, 0.28, 0);
  tipGroup.add(collar, cushion, bore);
  shellFront.add(tipGroup);

  root.add(shellBack, shellFront);

  if (!detailed) {
    return { root, shellFront, shellBack, tipGroup };
  }

  // ── Internal Exploded Components for Hero Earbud ───────────────────────
  // 1) Tiny stem battery
  const battery = new THREE.Group();
  const batCyl = makeMesh(new THREE.CylinderGeometry(0.115, 0.115, 0.72, 16), PAL.yellow, { transparent: true, opacity: 1 });
  const batCap = makeMesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 12), PAL.gray, { transparent: true, opacity: 1 });
  batCap.position.y = 0.38;
  const batTex = labelCanvasTex('BAT', { w: 128, h: 64, bg: '#1A1A1E', fg: '#FFD43B', fontSize: 34, radius: 10 });
  const batLbl = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.095), new THREE.MeshBasicMaterial({ map: batTex, transparent: true }));
  batLbl.position.set(0, 0, 0.125);
  battery.add(batCyl, batCap, batLbl);
  battery.position.set(-0.02, -0.52, 0);

  // 2) Miniature green PCB inside acoustic chamber + stem spine
  const pcb = new THREE.Group();
  const pcbMain = makeMesh(roundBoxGeo(0.56, 0.62, 0.075, 0.08, 0.012, 4), PAL.green, { transparent: true, opacity: 1 });
  pcbMain.position.set(-0.04, 0.34, 0);
  const pcbTail = makeMesh(roundBoxGeo(0.16, 0.56, 0.06, 0.04, 0.01, 3), PAL.green, { transparent: true, opacity: 1 });
  pcbTail.position.set(-0.02, -0.18, 0);
  // Crisp trace lines on PCB
  const traceCurve1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.02, -0.40, 0.048),
    new THREE.Vector3(-0.02, 0.08, 0.048),
    new THREE.Vector3(-0.04, 0.34, 0.048),
  ]);
  const traceCurve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.04, 0.34, 0.048),
    new THREE.Vector3(0.24, 0.36, 0.048),
    new THREE.Vector3(0.46, 0.36, 0.048),
  ]);
  const traceMat1 = flatMat(PAL.cyan, { transparent: true, opacity: 0.9 });
  const traceMat2 = flatMat(PAL.yellow, { transparent: true, opacity: 0.9 });
  const traceMesh1 = new THREE.Mesh(new THREE.TubeGeometry(traceCurve1, 20, 0.018, 6, false), traceMat1);
  const traceMesh2 = new THREE.Mesh(new THREE.TubeGeometry(traceCurve2, 20, 0.018, 6, false), traceMat2);
  pcb.add(pcbMain, pcbTail, traceMesh1, traceMesh2);

  // 3) Ceramic chip Bluetooth Antenna (stem-upper edge)
  const antenna = new THREE.Group();
  const antBody = makeMesh(roundBoxGeo(0.14, 0.32, 0.09, 0.03, 0.01, 3), PAL.cyan, { transparent: true, opacity: 1 });
  const antStrip = makeMesh(roundBoxGeo(0.05, 0.24, 0.105, 0.015, 0.005, 3), PAL.yellow, { flat: true, edges: false, transparent: true, opacity: 1 });
  antenna.add(antBody, antStrip);
  antenna.position.set(-0.24, 0.02, 0.02);

  // 4) Hero Bluetooth / DAC Chip (glows yellow when reconstructing audio!)
  const btChip = new THREE.Group();
  const chipBody = makeMesh(roundBoxGeo(0.32, 0.32, 0.10, 0.04, 0.012, 3), PAL.navy, { transparent: true, opacity: 1 });
  const chipGlow = makeMesh(roundBoxGeo(0.38, 0.38, 0.02, 0.05, 0.005, 3), PAL.yellow, { flat: true, edges: false, transparent: true, opacity: 0 });
  chipGlow.position.z = 0.055;
  const btTex = labelCanvasTex('BT', { w: 128, h: 128, bg: '#0E1A2B', fg: '#FFD43B', border: '#4FD1E8', fontSize: 56, radius: 18, sub: 'DAC' });
  const btLbl = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), new THREE.MeshBasicMaterial({ map: btTex, transparent: true }));
  btLbl.position.z = 0.068;
  btChip.add(chipGlow, chipBody, btLbl);
  btChip.position.set(-0.04, 0.34, 0.08);

  // 5) Internal Speaker Driver (detailed sub-exploded dynamic driver in chamber!)
  const driver = buildDynamicDriverUnit();
  driver.root.position.set(0.28, 0.36, 0.0);
  driver.root.rotation.z = -Math.PI / 2; // Diaphragm faces +X toward ear tip!
  driver.root.scale.setScalar(0.34);

  // Internal pulse packets along earbud trace (antenna -> btChip -> driver)
  const earPulseNodes = [];
  for (let i = 0; i < 4; i++) {
    const p = makeMesh(new THREE.SphereGeometry(0.055, 10, 10), i < 2 ? PAL.cyan : PAL.yellow, { flat: true, edges: false, transparent: true, opacity: 0 });
    earPulseNodes.push(p);
    root.add(p);
  }

  root.add(battery, pcb, antenna, btChip, driver.root);

  // Register ExplodedObject for compact 9:16-calibrated separation
  const exp = new ExplodedObject(root, 'earbud');
  exp.addPart('shellBack', shellBack, { offset: [-0.62, 0.18, -0.78], rot: [0, -0.22, 0.05], order: 0 });
  exp.addPart('battery', battery, { offset: [-0.36, -0.72, 0.06], order: 1, label: 'BATTERY', labelOffset: [-0.42, -0.28, 0.12] });
  exp.addPart('antenna', antenna, { offset: [-0.62, 0.12, 0.24], order: 2, label: 'ANTENNA', labelOffset: [-0.08, 0.34, 0.12], labelStyle: { bg: '#4FD1E8', fg: '#0E1A2B' } });
  exp.addPart('pcb', pcb, { offset: [-0.08, 0.0, 0.0], order: 3, label: 'CIRCUIT BOARD', labelOffset: [-0.1, -0.68, 0.15] });
  exp.addPart('btChip', btChip, { offset: [-0.04, 0.20, 0.44], order: 4, label: 'BT CHIP · DAC', labelOffset: [-0.15, 0.90, 0.22], labelStyle: { bg: '#FFD43B', fg: '#1A1A1E' } });
  exp.addPart('driver', driver.root, { offset: [0.68, 0.08, 0.08], order: 5, label: 'SPEAKER DRIVER', labelOffset: [0.12, 0.56, 0.15], labelStyle: { bg: '#FF8C42', fg: '#1A1A1E' } });
  exp.addPart('shellFront', shellFront, { offset: [0.58, 0.20, 0.92], rot: [0, 0.26, -0.04], order: 6, fadeAtExplode: 0.18 });

  return {
    root,
    exp,
    shellFront,
    shellBack,
    tipGroup,
    battery,
    pcb,
    antenna,
    btChip,
    chipGlow,
    traceMat1,
    traceMat2,
    driver,
    earPulseNodes,
  };
}

// Dynamic Driver Sub-Assembly (axis points UP +Y in local space; rotated -90° Z when mounted in earbud)
function buildDynamicDriverUnit() {
  const root = new THREE.Group();

  // Outer basket / housing frame
  const housing = new THREE.Group();
  const basketRing = makeMesh(new THREE.CylinderGeometry(1.06, 0.96, 0.34, 28, 1, true), PAL.slate, { side: THREE.DoubleSide, transparent: true, opacity: 1 });
  const basketRim = makeMesh(new THREE.TorusGeometry(1.06, 0.08, 10, 28), PAL.slateLight, { transparent: true, opacity: 1 });
  basketRim.rotation.x = Math.PI / 2;
  basketRim.position.y = 0.17;
  const basketBack = makeMesh(new THREE.CylinderGeometry(0.96, 0.92, 0.12, 28), PAL.navy, { transparent: true, opacity: 1 });
  basketBack.position.y = -0.22;
  housing.add(basketRing, basketRim, basketBack);

  // Permanent magnet ring (coral-red N + royal-blue S polarity cue)
  const magnet = new THREE.Group();
  const magRed = makeMesh(new THREE.TorusGeometry(0.56, 0.14, 14, 28), PAL.red, { transparent: true, opacity: 1 });
  magRed.rotation.x = Math.PI / 2;
  magRed.position.y = 0.08;
  const magBlue = makeMesh(new THREE.TorusGeometry(0.56, 0.14, 14, 28), PAL.blue, { transparent: true, opacity: 1 });
  magBlue.rotation.x = Math.PI / 2;
  magBlue.position.y = -0.14;
  const magCore = makeMesh(new THREE.CylinderGeometry(0.28, 0.28, 0.42, 22), PAL.grayDark, { transparent: true, opacity: 1 });
  magCore.position.y = -0.04;
  magnet.add(magRed, magBlue, magCore);

  // Subtle magnetic field flux arcs around gap (fade in during Scene 5)
  const fieldLines = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ang) * 0.56, 0.18, Math.sin(ang) * 0.56),
      new THREE.Vector3(Math.cos(ang) * 0.88, 0.0, Math.sin(ang) * 0.88),
      new THREE.Vector3(Math.cos(ang) * 0.56, -0.20, Math.sin(ang) * 0.56),
    ]);
    const fm = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 14, 0.022, 6, false),
      flatMat(PAL.cyanBright, { transparent: true, opacity: 0.72 })
    );
    fieldLines.add(fm);
  }

  // Voice coil (stacked bright orange/copper wire rings!)
  const voiceCoil = new THREE.Group();
  const coilBody = makeMesh(new THREE.CylinderGeometry(0.38, 0.38, 0.42, 24, 1, true), 0xFF8C42, { side: THREE.DoubleSide, transparent: true, opacity: 1 });
  voiceCoil.add(coilBody);
  for (let i = -2; i <= 2; i++) {
    const wire = makeMesh(new THREE.TorusGeometry(0.39, 0.032, 8, 26), i % 2 === 0 ? PAL.yellow : 0xFF7B29, { edges: false, transparent: true, opacity: 1 });
    wire.rotation.x = Math.PI / 2;
    wire.position.y = i * 0.075;
    voiceCoil.add(wire);
  }

  // Thin flexible diaphragm cone & dome
  const diaphragm = new THREE.Group();
  const surround = makeMesh(new THREE.TorusGeometry(0.92, 0.10, 12, 32), PAL.cyan, { transparent: true, opacity: 1 });
  surround.rotation.x = Math.PI / 2;
  const cone = makeMesh(new THREE.CylinderGeometry(0.46, 0.90, 0.24, 30, 1, true), 0xE6EDF5, { side: THREE.DoubleSide, transparent: true, opacity: 0.96 });
  cone.position.y = 0.06;
  const dome = makeMesh(new THREE.SphereGeometry(0.46, 26, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), PAL.white, { transparent: true, opacity: 0.98, edges: false });
  dome.scale.set(1.0, 0.62, 1.0);
  dome.position.y = 0.16;
  addHull(dome, 1.045, PAL.ink, 1);
  const rib = makeMesh(new THREE.TorusGeometry(0.68, 0.022, 6, 30), PAL.cyan, { flat: true, edges: false, transparent: true, opacity: 0.85 });
  rib.rotation.x = Math.PI / 2;
  rib.position.y = 0.07;
  diaphragm.add(surround, cone, dome, rib);

  // Expanding cyan & yellow acoustic sound-wave rings above diaphragm
  const soundWaves = [];
  for (let i = 0; i < 4; i++) {
    const sw = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.045, 8, 32),
      flatMat(i % 2 === 0 ? PAL.cyan : PAL.yellow, { transparent: true, opacity: 0 })
    );
    sw.rotation.x = Math.PI / 2;
    root.add(sw);
    soundWaves.push(sw);
  }

  root.add(housing, magnet, fieldLines, voiceCoil, diaphragm);

  const exp = new ExplodedObject(root, 'driver');
  exp.addPart('housing', housing, { offset: [0, -1.25, 0], order: 0, label: 'HOUSING', labelOffset: [-1.18, 0.22, 0] });
  exp.addPart('magnet', magnet, { offset: [0, -0.45, 0], order: 1, label: 'MAGNET', labelOffset: [1.15, 0.0, 0], labelStyle: { bg: '#E04F5F', fg: '#FFFFFF' } });
  exp.addPart('voiceCoil', voiceCoil, { offset: [0, 0.58, 0], order: 2, label: 'VOICE COIL', labelOffset: [-1.15, 0.05, 0], labelStyle: { bg: '#FF8C42', fg: '#1A1A1E' } });
  exp.addPart('diaphragm', diaphragm, { offset: [0, 1.48, 0], order: 3, label: 'DIAPHRAGM', labelOffset: [0.0, 0.65, 0], labelStyle: { bg: '#4FD1E8', fg: '#0E1A2B' } });

  return {
    root, exp, housing, magnet, fieldLines, voiceCoil, diaphragm, soundWaves,
    updateVibration(t, active = 0, explodeAmt = 0) {
      const k = clamp01(active);
      // Natural lively oscillation representing audio frequencies
      const wave = (Math.sin(t * 22.0) * 0.65 + Math.sin(t * 37.0) * 0.35) * k;
      const disp = wave * 0.19;
      voiceCoil.position.y = (0.58 * explodeAmt) + disp;
      diaphragm.position.y = (1.48 * explodeAmt) + disp * 1.15;
      // Subtle flex scale on dome
      dome.scale.set(1.0 + wave * 0.03, 0.62 + wave * 0.09, 1.0 + wave * 0.03);
      setGroupOpacity(fieldLines, k * 0.92);
      // Expanding cyan + yellow acoustic pressure waves
      soundWaves.forEach((sw, i) => {
        const u = ((t * 1.25) + i / soundWaves.length) % 1;
        sw.visible = k > 0.04;
        if (!sw.visible) return;
        sw.position.y = (1.68 * explodeAmt) + 0.35 + u * 2.15;
        sw.scale.setScalar(0.55 + u * 1.45);
        sw.material.opacity = Math.sin(u * Math.PI) * k * 0.92;
      });
    },
  };
}

// Helper: build friendly bright stylized flat-vector human ear + inner-ear cochlea cutaway
function buildStylizedEar() {
  const root = new THREE.Group();

  // Soft warm flat-vector ear outer silhouette
  const earShape = new THREE.Shape();
  earShape.moveTo(-0.35, -1.15);
  earShape.bezierCurveTo(-0.15, -1.65, 0.55, -1.65, 0.72, -1.05);
  earShape.bezierCurveTo(0.85, -0.55, 1.18, 0.0, 1.08, 0.72);
  earShape.bezierCurveTo(0.95, 1.45, 0.12, 1.72, -0.45, 1.25);
  earShape.bezierCurveTo(-0.85, 0.88, -0.82, 0.10, -0.55, -0.35);
  earShape.bezierCurveTo(-0.42, -0.58, -0.52, -0.90, -0.35, -1.15);

  const earGeo = new THREE.ExtrudeGeometry(earShape, {
    depth: 0.28, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.08, bevelSegments: 4, curveSegments: 24,
  });
  earGeo.center();
  const outerEar = makeMesh(earGeo, 0xF2B892, { transparent: true, opacity: 1, edges: false });
  addHull(outerEar, 1.04, PAL.ink, 1);

  // Inner ear fold (antihelix)
  const foldCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.20, 0.85, 0.22),
    new THREE.Vector3(0.45, 0.92, 0.22),
    new THREE.Vector3(0.55, 0.15, 0.22),
    new THREE.Vector3(0.18, -0.48, 0.22),
  ]);
  const fold = makeMesh(new THREE.TubeGeometry(foldCurve, 22, 0.11, 10, false), 0xE2A57D, { edges: false, transparent: true, opacity: 1 });

  // Ear canal recessed opening
  const canal = makeMesh(new THREE.CylinderGeometry(0.28, 0.20, 0.34, 18), PAL.slate, { transparent: true, opacity: 1 });
  canal.rotation.z = Math.PI / 2;
  canal.position.set(-0.28, -0.10, 0.16);

  // Cute flat-vector Inner-Ear / Cochlea Cutaway Badge (pops up beside canal!)
  const cochleaBadge = new THREE.Group();
  const badgeBg = makeMesh(new THREE.CylinderGeometry(0.76, 0.76, 0.10, 28), PAL.xrayBlue, { transparent: true, opacity: 1 });
  badgeBg.rotation.x = Math.PI / 2;
  const badgeRim = makeMesh(new THREE.TorusGeometry(0.76, 0.07, 10, 32), PAL.cyan, { transparent: true, opacity: 1 });

  // Canal tube into glowing yellow/cyan cochlea spiral
  const spiralPts = [];
  for (let i = 0; i <= 26; i++) {
    const u = i / 26;
    const ang = u * Math.PI * 3.15;
    const r = lerp(0.48, 0.08, u);
    spiralPts.push(new THREE.Vector3(Math.cos(ang) * r + 0.04, Math.sin(ang) * r, 0.10));
  }
  const spiralCurve = new THREE.CatmullRomCurve3(spiralPts);
  const spiralTube = new THREE.Mesh(
    new THREE.TubeGeometry(spiralCurve, 44, 0.085, 10, false),
    flatMat(PAL.yellow, { transparent: true, opacity: 1 })
  );
  const spiralPulseRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.04, 8, 28),
    flatMat(PAL.cyanBright, { transparent: true, opacity: 0.7 })
  );
  spiralPulseRing.position.z = 0.14;
  cochleaBadge.add(badgeBg, badgeRim, spiralTube, spiralPulseRing);
  cochleaBadge.position.set(0.92, 0.86, 0.34);

  // Animated traveling wave rings between earbud and ear canal
  const canalWaves = [];
  for (let i = 0; i < 4; i++) {
    const cw = new THREE.Mesh(
      new THREE.TorusGeometry(0.30, 0.042, 8, 26),
      flatMat(i % 2 === 0 ? PAL.cyan : PAL.yellow, { transparent: true, opacity: 0 })
    );
    cw.rotation.y = Math.PI / 2;
    canalWaves.push(cw);
    root.add(cw);
  }

  root.add(outerEar, fold, canal, cochleaBadge);
  return { root, outerEar, fold, canal, cochleaBadge, spiralTube, spiralPulseRing, canalWaves };
}

export function buildWirelessEarbudsAssembly() {
  const world = new THREE.Group();

  // ── 1) Studio Circular Platform (high-contrast rim + bright clean top!) ──
  const platform = new THREE.Group();
  const baseDisc = makeMesh(new THREE.CylinderGeometry(3.45, 3.62, 0.24, 48), 0x1B3E61, { receiveShadow: true, transparent: true, opacity: 1 });
  baseDisc.position.y = -0.12;
  const topCap = makeMesh(new THREE.CylinderGeometry(3.38, 3.40, 0.05, 48), 0xE7F3FA, { receiveShadow: true, transparent: true, opacity: 1, edges: false });
  topCap.position.y = 0.005;
  const ringOuter = new THREE.Mesh(new THREE.RingGeometry(2.52, 2.66, 48), flatMat(PAL.cyan, { transparent: true, opacity: 0.92, side: THREE.DoubleSide }));
  ringOuter.rotation.x = -Math.PI / 2;
  ringOuter.position.y = 0.036;
  const ringInner = new THREE.Mesh(new THREE.RingGeometry(1.42, 1.54, 40), flatMat(PAL.yellow, { transparent: true, opacity: 0.90, side: THREE.DoubleSide }));
  ringInner.rotation.x = -Math.PI / 2;
  ringInner.position.y = 0.036;
  platform.add(baseDisc, topCap, ringOuter, ringInner);
  platform.position.y = -1.42;
  world.add(platform);

  // ── 2) Hero Smartphone (Exploded: Back Panel + PCB/BT Chip/Antenna + Screen) ──
  const phoneGroup = new THREE.Group();
  const musicUI = createMusicScreenCanvas();

  // Back Panel (recessed behind PCB bay so ZERO bleed-through when assembled!)
  const backPanel = new THREE.Group();
  backPanel.position.z = -0.11;
  const backSlab = makeMesh(roundBoxGeo(1.78, 3.44, 0.14, 0.22, 0.025, 6), PAL.steelLight, { castShadow: true, transparent: true, opacity: 1 });
  const camBump = makeMesh(roundBoxGeo(0.56, 0.56, 0.07, 0.11, 0.015, 4), PAL.navy, { transparent: true, opacity: 1 });
  camBump.position.set(-0.44, 1.18, -0.10);
  const lens1 = makeMesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 16), PAL.cyan, { edges: false, transparent: true, opacity: 1 });
  lens1.rotation.x = Math.PI / 2;
  lens1.position.set(-0.56, 1.30, -0.14);
  const lens2 = makeMesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 16), PAL.blue, { edges: false, transparent: true, opacity: 1 });
  lens2.rotation.x = Math.PI / 2;
  lens2.position.set(-0.32, 1.06, -0.14);
  backPanel.add(backSlab, camBump, lens1, lens2);

  // Internal PCB Layer
  const phonePCB = new THREE.Group();
  const pcbSlab = makeMesh(roundBoxGeo(1.56, 3.16, 0.08, 0.14, 0.015, 4), PAL.green, { transparent: true, opacity: 1 });
  const phoneBat = makeMesh(roundBoxGeo(1.22, 1.62, 0.09, 0.08, 0.012, 4), PAL.yellow, { transparent: true, opacity: 1 });
  phoneBat.position.set(0, -0.58, 0.06);
  const pBatTex = labelCanvasTex('BATTERY', { w: 256, h: 80, bg: '#1A1A1E', fg: '#FFD43B', fontSize: 38, radius: 12 });
  const pBatLbl = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.27), new THREE.MeshBasicMaterial({ map: pBatTex, transparent: true }));
  pBatLbl.position.set(0, -0.58, 0.115);

  // Phone Bluetooth Chip
  const phoneBT = new THREE.Group();
  const pbtSlab = makeMesh(roundBoxGeo(0.58, 0.58, 0.10, 0.06, 0.012, 3), PAL.navy, { transparent: true, opacity: 1 });
  const pbtGlow = makeMesh(roundBoxGeo(0.68, 0.68, 0.02, 0.08, 0.005, 3), PAL.cyan, { flat: true, edges: false, transparent: true, opacity: 0 });
  pbtGlow.position.z = 0.06;
  const pbtTex = labelCanvasTex('BT 5.3', { w: 192, h: 192, bg: '#0E1A2B', fg: '#FFFFFF', border: '#4FD1E8', fontSize: 42, radius: 22, sub: '2.4 GHz' });
  const pbtLbl = new THREE.Mesh(new THREE.PlaneGeometry(0.50, 0.50), new THREE.MeshBasicMaterial({ map: pbtTex, transparent: true }));
  pbtLbl.position.z = 0.072;
  phoneBT.add(pbtGlow, pbtSlab, pbtLbl);
  phoneBT.position.set(-0.22, 0.72, 0.07);

  // Phone Antenna Bar (top-right edge for crisp visual bridge to earbuds!)
  const phoneAntenna = new THREE.Group();
  const antStrip = makeMesh(roundBoxGeo(0.18, 1.05, 0.11, 0.04, 0.01, 3), PAL.cyan, { transparent: true, opacity: 1 });
  const antGlow = makeMesh(roundBoxGeo(0.26, 1.15, 0.03, 0.06, 0.005, 3), PAL.yellow, { flat: true, edges: false, transparent: true, opacity: 0 });
  antGlow.position.z = 0.065;
  phoneAntenna.add(antGlow, antStrip);
  phoneAntenna.position.set(0.68, 0.96, 0.07);

  // Illuminated PCB circuit traces: screen -> BT chip -> antenna
  const pTraceCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 0.72, 0.085),
    new THREE.Vector3(0.20, 0.72, 0.085),
    new THREE.Vector3(0.42, 0.96, 0.085),
    new THREE.Vector3(0.68, 0.96, 0.085),
  ]);
  const pTraceMat = flatMat(PAL.cyanBright, { transparent: true, opacity: 0.45 });
  const pTrace = new THREE.Mesh(new THREE.TubeGeometry(pTraceCurve, 24, 0.032, 8, false), pTraceMat);

  // Small extra decor chips/traces on upper motherboard
  const cpuDecor = makeMesh(roundBoxGeo(0.42, 0.42, 0.08, 0.05, 0.01, 3), PAL.slate, { transparent: true, opacity: 1 });
  cpuDecor.position.set(0.22, 0.42, 0.06);
  const ramDecor = makeMesh(roundBoxGeo(0.32, 0.18, 0.06, 0.03, 0.008, 3), PAL.blue, { transparent: true, opacity: 1 });
  ramDecor.position.set(-0.34, 1.24, 0.055);
  phonePCB.add(pcbSlab, phoneBat, pBatLbl, phoneBT, phoneAntenna, pTrace, cpuDecor, ramDecor);

  // Front Display Layer (positioned cleanly in front of PCB bay + chips!)
  const phoneScreen = new THREE.Group();
  phoneScreen.position.z = 0.14;
  const scrSlab = makeMesh(roundBoxGeo(1.78, 3.44, 0.10, 0.22, 0.02, 6), PAL.ink, { transparent: true, opacity: 1 });
  const scrPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.62, 3.04),
    new THREE.MeshBasicMaterial({ map: musicUI.tex, transparent: true, opacity: 1 })
  );
  // scrSlab depth is 0.10 centered -> front face is +0.05; put plane at +0.068 for zero z-fighting!
  scrPlane.position.z = 0.068;
  phoneScreen.add(scrSlab, scrPlane);

  phoneGroup.add(backPanel, phonePCB, phoneScreen);
  const phoneExp = new ExplodedObject(phoneGroup, 'phone');
  phoneExp.addPart('backPanel', backPanel, { offset: [-0.20, -0.05, -0.95], order: 0 });
  phoneExp.addPart('pcb', phonePCB, { offset: [0, 0, 0], order: 1 });
  phoneExp.addPart('screen', phoneScreen, { offset: [0.22, 0.10, 1.05], order: 2, fadeAtExplode: 0.14 });

  // Digital Data Squares (waveform breaking into glowing tiny chunks in Scene 2!)
  const dataChunks = [];
  const chunkColors = [PAL.cyan, PAL.yellow, PAL.greenLight, 0xFF8C42];
  for (let i = 0; i < 14; i++) {
    const sq = makeMesh(roundBoxGeo(0.14, 0.14, 0.07, 0.03, 0.008, 3), chunkColors[i % chunkColors.length], { flat: true, transparent: true, opacity: 0 });
    dataChunks.push(sq);
    phoneGroup.add(sq);
  }

  // ── 3) Pair of Wireless Earbuds (crisp platinum + bold ink hulls!) ──────
  const heroEarbud = buildEarbudUnit({ detailed: true, tint: 0xE6EDF5 });
  const twinEarbud = buildEarbudUnit({ detailed: false, tint: 0xD7E1EC });
  twinEarbud.root.scale.setScalar(0.84);
  world.add(phoneGroup, heroEarbud.root, twinEarbud.root);

  // ── 4) Floating Music Notes (Scene 1 & Scene 7) ────────────────────────
  const musicNotes = [
    makeMusicNote(PAL.yellow, false),
    makeMusicNote(PAL.cyan, true),
    makeMusicNote(0xFF8C42, false),
    makeMusicNote(PAL.greenLight, true),
  ];
  musicNotes.forEach((n) => world.add(n));

  // ── 5) Bluetooth Radio Waves & Air Data Packets (Scene 1, 3, 7) ────────
  const radioGroup = new THREE.Group();
  const radioArcs = [];
  for (let i = 0; i < 5; i++) {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.45 + i * 0.24, 0.036, 8, 28, Math.PI * 0.62),
      flatMat(i % 2 === 0 ? PAL.cyan : PAL.cyanBright, { transparent: true, opacity: 0 })
    );
    arc.rotation.z = -Math.PI * 0.31;
    radioArcs.push(arc);
    radioGroup.add(arc);
  }
  const airPackets = [];
  for (let i = 0; i < 8; i++) {
    const pk = makeMesh(roundBoxGeo(0.15, 0.15, 0.10, 0.035, 0.008, 3), i % 3 === 0 ? PAL.yellow : PAL.cyan, { flat: true, transparent: true, opacity: 0 });
    airPackets.push(pk);
    radioGroup.add(pk);
  }
  // Simple flat-vector oscillating sine-wave indicator line in mid-air (Scene 3)
  const sinePts = [];
  for (let i = 0; i <= 48; i++) {
    const u = i / 48;
    sinePts.push(new THREE.Vector3((u - 0.5) * 3.1, Math.sin(u * Math.PI * 6) * 0.24, 0));
  }
  const sineGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sinePts), 64, 0.038, 8, false);
  const sineWave = new THREE.Mesh(sineGeo, flatMat(PAL.cyan, { transparent: true, opacity: 0 }));
  const sineBack = new THREE.Mesh(sineGeo, flatMat(PAL.ink, { transparent: true, opacity: 0, side: THREE.BackSide }));
  sineBack.scale.set(1.01, 1.18, 1.25);
  const sineGroup = new THREE.Group();
  sineGroup.add(sineBack, sineWave);
  radioGroup.add(sineGroup);
  world.add(radioGroup);

  // ── 6) Standalone Hero Dynamic Speaker Driver (Scene 5 Macro!) ─────────
  const heroDriver = buildDynamicDriverUnit();
  heroDriver.root.scale.setScalar(1.15);
  heroDriver.root.visible = false;
  world.add(heroDriver.root);

  // ── 7) Stylized Human Ear & Inner Ear Cutaway (Scene 6!) ───────────────
  const ear = buildStylizedEar();
  ear.root.visible = false;
  world.add(ear.root);

  // Helper to update radio packets along arc between any two world points
  const _ptA = new THREE.Vector3();
  const _ptB = new THREE.Vector3();
  const _mid = new THREE.Vector3();
  const _airCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]);

  function updateRadioBridge(t, posA, posB, { arcAlpha = 0, packetAlpha = 0, sineAlpha = 0, speed = 0.68 } = {}) {
    _ptA.set(posA[0], posA[1], posA[2]);
    _ptB.set(posB[0], posB[1], posB[2]);
    _mid.lerpVectors(_ptA, _ptB, 0.5);
    _mid.y += 0.42;
    _airCurve.points[0].copy(_ptA);
    _airCurve.points[1].copy(_mid);
    _airCurve.points[2].copy(_ptB);

    radioArcs.forEach((arc, i) => {
      const u = ((t * 0.85) + i / radioArcs.length) % 1;
      arc.visible = arcAlpha > 0.02;
      if (!arc.visible) return;
      _airCurve.getPointAt(u * 0.72, arc.position);
      arc.scale.setScalar(0.55 + u * 1.10);
      arc.material.opacity = Math.sin(u * Math.PI) * arcAlpha * 0.90;
    });

    airPackets.forEach((pk, i) => {
      const u = ((t * speed) + i / airPackets.length) % 1;
      pk.visible = packetAlpha > 0.02;
      if (!pk.visible) return;
      _airCurve.getPointAt(u, pk.position);
      pk.position.y += Math.sin(u * Math.PI * 5 + t * 8) * 0.10;
      pk.rotation.set(t * 2.2 + i, t * 2.8, 0);
      pk.scale.setScalar((0.75 + 0.35 * Math.sin(u * Math.PI)) * clamp01(packetAlpha * 1.2));
      pk.material.opacity = clamp01(packetAlpha) * (0.25 + 0.75 * Math.sin(u * Math.PI));
    });

    sineGroup.visible = sineAlpha > 0.02;
    if (sineGroup.visible) {
      sineGroup.position.set(_mid.x, _mid.y - 0.58, _mid.z + 0.25);
      sineGroup.rotation.z = Math.atan2(_ptB.y - _ptA.y, _ptB.x - _ptA.x) * 0.4;
      sineWave.material.opacity = sineAlpha * 0.95;
      sineBack.material.opacity = sineAlpha * 0.95;
    }
  }

  function updateDataChunks(t, active = 0) {
    dataChunks.forEach((sq, i) => {
      sq.visible = active > 0.02;
      if (!sq.visible) return;
      const u = ((t * 0.92) + i / dataChunks.length) % 1;
      // Start near phone waveform center, fall/route cleanly into BT 5.3 chip then over to antenna!
      if (u < 0.6) {
        const k = u / 0.6;
        sq.position.set(
          lerp(-0.55 + (i % 5) * 0.28, -0.22, k),
          lerp(-0.35 + Math.sin(i * 1.3) * 0.22, 0.72, k),
          lerp(0.55, 0.18, k)
        );
      } else {
        const k = (u - 0.6) / 0.4;
        sq.position.set(
          lerp(-0.22, 0.68, k),
          lerp(0.72, 0.96, k),
          0.18
        );
      }
      sq.rotation.set(t * 2 + i, t * 2.5, 0);
      sq.scale.setScalar(0.75 + 0.30 * Math.sin(u * Math.PI));
      sq.material.opacity = clamp01(active) * Math.sin(u * Math.PI);
    });
  }

  function updateEarPulses(t, active = 0) {
    const { earPulseNodes } = heroEarbud;
    earPulseNodes.forEach((p, i) => {
      p.visible = active > 0.02;
      if (!p.visible) return;
      const u = ((t * 0.95) + i / earPulseNodes.length) % 1;
      // Antenna -> BT chip -> Speaker driver inside exploded earbud coords
      if (u < 0.5) {
        const k = u / 0.5;
        p.position.set(lerp(-1.12, -0.12, k), lerp(-0.08, 0.52, k), lerp(0.24, 0.48, k));
        p.material.color.setHex(PAL.cyan);
      } else {
        const k = (u - 0.5) / 0.5;
        p.position.set(lerp(-0.12, 1.22, k), lerp(0.52, 0.38, k), lerp(0.48, 0.10, k));
        p.material.color.setHex(PAL.yellow);
      }
      p.scale.setScalar(0.85 + 0.35 * Math.sin(u * Math.PI));
      p.material.opacity = clamp01(active) * Math.sin(u * Math.PI);
    });
  }

  function updateEarWaves(t, active = 0) {
    ear.canalWaves.forEach((cw, i) => {
      cw.visible = active > 0.02;
      if (!cw.visible) return;
      const u = ((t * 1.15) + i / ear.canalWaves.length) % 1;
      cw.position.set(lerp(-1.95, -0.25, u), -0.05 + Math.sin(u * 4) * 0.04, 0.22);
      cw.scale.setScalar(0.55 + u * 0.95);
      cw.material.opacity = Math.sin(u * Math.PI) * active * 0.92;
    });
    const p = 1 + 0.14 * Math.sin(t * 7.5);
    ear.spiralPulseRing.scale.setScalar(p);
    ear.spiralPulseRing.material.opacity = active * 0.85;
  }

  return {
    world,
    platform,
    phoneGroup,
    phoneExp,
    phoneBT,
    pbtGlow,
    phoneAntenna,
    antGlow,
    pTraceMat,
    musicUI,
    heroEarbud,
    twinEarbud,
    musicNotes,
    heroDriver,
    ear,
    updateRadioBridge,
    updateDataChunks,
    updateEarPulses,
    updateEarWaves,
  };
}
