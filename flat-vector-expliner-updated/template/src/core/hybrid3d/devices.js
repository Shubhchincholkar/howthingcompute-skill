// Reusable Flat-Vector 3D Device & Component Library for flat-vector-explainer (HYBRID_3D_EXPLODED_VIEW).
// Every builder returns an ExplodedObject (or extends it with device-specific helpers like setClick / drawScreen).
// Devices: Desk, Mouse, Monitor, PCTower (with Motherboard/USB/CPU/RAM/GPU), standalone CPU, RAM, SSD,
//          Smartphone, Mechanical Keyboard Switch, Router, USB Connector.
import * as THREE from '../../../vendor/three.module.js';
import {
  PAL, toonMat, flatMat, makeMesh, addEdges, addHull, roundBoxGeo,
  labelCanvasTex, clamp01, easeInOutCubic, easeOutBack, lerp, setGroupOpacity,
} from './materials.js';
import { ExplodedObject } from './exploded.js';

// ── 1. Clean Studio Desk & Mouse Pad ────────────────────────────────────────
export function createDesk3D({ width = 9.6, depth = 5.4, withPad = true, padPos = [1.42, 0.016, 1.05] } = {}) {
  const g = new THREE.Group();
  const top = makeMesh(roundBoxGeo(width, 0.24, depth, 0.28, 0.02, 5), PAL.deskTop, {
    receiveShadow: true, edgeThreshold: 30,
  });
  top.position.set(0, -0.12, -0.2);
  g.add(top);

  const apron = makeMesh(roundBoxGeo(width - 0.3, 0.22, depth - 0.3, 0.24, 0.01, 4), PAL.deskEdge, {
    edgeThreshold: 30,
  });
  apron.position.set(0, -0.34, -0.2);
  g.add(apron);

  if (withPad) {
    const pad = makeMesh(roundBoxGeo(2.05, 0.032, 2.25, 0.22, 0.008, 5), PAL.deskMat, {
      edgeThreshold: 32,
    });
    pad.position.set(padPos[0], padPos[1], padPos[2]);
    g.add(pad);
  }

  const shadowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(width + 0.6, depth + 0.6),
    new THREE.ShadowMaterial({ opacity: 0.14 })
  );
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.set(0, 0.003, -0.2);
  shadowFloor.receiveShadow = true;
  g.add(shadowFloor);

  return g;
}

// ── 2. Computer Mouse (Exploded: Bottom, PCB, Switch, ScrollWheel, TopShell) ─
export function createMouse3D({ accentColor = PAL.blue, switchColor = PAL.yellow } = {}) {
  const root = new THREE.Group();
  const exploded = new ExplodedObject(root, 'mouse');

  const bottomShell = new THREE.Group();
  const basePlate = makeMesh(roundBoxGeo(1.06, 0.12, 1.72, 0.44, 0.02, 7), PAL.slate, { castShadow: true, edgeThreshold: 22 });
  basePlate.position.set(0, 0.06, 0);
  const baseTrim = makeMesh(roundBoxGeo(1.09, 0.04, 1.74, 0.45, 0.006, 7), accentColor, { edgeThreshold: 30 });
  baseTrim.position.set(0, 0.12, 0);
  const lensRing = makeMesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 18), PAL.cyan, { edgeThreshold: 30 });
  lensRing.position.set(0, 0.125, 0.14);
  bottomShell.add(basePlate, baseTrim, lensRing);
  root.add(bottomShell);

  const pcb = new THREE.Group();
  const board = makeMesh(roundBoxGeo(0.90, 0.065, 1.50, 0.36, 0.008, 6), PAL.green, { edgeThreshold: 26 });
  board.position.set(0, 0.17, 0);
  pcb.add(board);

  const tracePts = [
    [new THREE.Vector3(-0.24, 0.207, -0.35), new THREE.Vector3(-0.24, 0.207, -0.05), new THREE.Vector3(-0.08, 0.207, 0.05)],
    [new THREE.Vector3(0.0, 0.207, -0.10), new THREE.Vector3(0.0, 0.207, -0.46), new THREE.Vector3(0.0, 0.207, -0.72)],
    [new THREE.Vector3(0.22, 0.207, -0.32), new THREE.Vector3(0.22, 0.207, 0.0), new THREE.Vector3(0.08, 0.207, 0.06)],
  ];
  tracePts.forEach((pts) => {
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, 0.017, 6, false),
      flatMat(0x88E8AD)
    );
    pcb.add(tube);
  });

  const signalCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.24, 0.225, -0.40),
    new THREE.Vector3(-0.24, 0.225, -0.12),
    new THREE.Vector3(-0.02, 0.225, 0.04),
    new THREE.Vector3(0.0, 0.225, -0.25),
    new THREE.Vector3(0.0, 0.225, -0.74),
  ]);
  const signalGlowTube = new THREE.Mesh(
    new THREE.TubeGeometry(signalCurve, 28, 0.022, 8, false),
    flatMat(PAL.cyan, { transparent: true, opacity: 0.0, depthWrite: false })
  );
  pcb.add(signalGlowTube);

  const mcu = makeMesh(roundBoxGeo(0.26, 0.06, 0.26, 0.03, 0.006, 3), PAL.slate, { edgeThreshold: 22 });
  mcu.position.set(0, 0.225, 0.08);
  const mcuLbl = new THREE.Mesh(
    new THREE.PlaneGeometry(0.22, 0.12),
    new THREE.MeshBasicMaterial({ map: labelCanvasTex('MCU', { w: 128, h: 64, bg: '#1A1A1E', fg: '#4FD1E8', fontSize: 38 }) })
  );
  mcuLbl.rotation.x = -Math.PI / 2;
  mcuLbl.position.set(0, 0.258, 0.08);
  pcb.add(mcu, mcuLbl);

  for (let i = 0; i < 4; i++) {
    const pin = makeMesh(new THREE.BoxGeometry(0.045, 0.045, 0.08), PAL.yellow, { edgeThreshold: 28 });
    pin.position.set(-0.105 + i * 0.07, 0.22, -0.68);
    pcb.add(pin);
  }
  const sensor = makeMesh(roundBoxGeo(0.24, 0.07, 0.20, 0.025, 0.005, 3), accentColor, { edgeThreshold: 24 });
  sensor.position.set(0, 0.23, 0.42);
  const sensorEye = makeMesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 16), PAL.red, { edgeThreshold: 30 });
  sensorEye.position.set(0, 0.27, 0.42);
  const rightSwitch = makeMesh(roundBoxGeo(0.22, 0.11, 0.30, 0.03, 0.006, 3), PAL.grayDark, { edgeThreshold: 26 });
  rightSwitch.position.set(0.24, 0.25, -0.40);
  pcb.add(sensor, sensorEye, rightSwitch);
  root.add(pcb);

  const switchGroup = new THREE.Group();
  switchGroup.position.set(-0.24, 0.255, -0.40);
  switchGroup.add(makeMesh(roundBoxGeo(0.25, 0.13, 0.34, 0.03, 0.006, 3), PAL.slateMid, { edgeThreshold: 22 }));
  for (let i = -1; i <= 1; i++) {
    const leg = makeMesh(new THREE.BoxGeometry(0.04, 0.06, 0.035), PAL.yellow, { edgeThreshold: 28 });
    leg.position.set(0, -0.055, i * 0.11);
    switchGroup.add(leg);
  }
  const plungerMat = toonMat(switchColor, { emissive: PAL.cyan, emissiveIntensity: 0 });
  const plunger = new THREE.Mesh(roundBoxGeo(0.11, 0.095, 0.12, 0.025, 0.006, 3), plungerMat);
  addEdges(plunger, { threshold: 24 });
  plunger.position.set(0, 0.09, -0.04);
  const swRingMat = flatMat(PAL.cyan, { transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false });
  const swRing = new THREE.Mesh(new THREE.RingGeometry(0.19, 0.25, 28), swRingMat);
  swRing.rotation.x = -Math.PI / 2;
  swRing.position.set(0, 0.10, 0);
  switchGroup.add(plunger, swRing);
  root.add(switchGroup);

  const scrollWheel = new THREE.Group();
  scrollWheel.position.set(0, 0.38, -0.37);
  const wheelGeo = new THREE.CylinderGeometry(0.155, 0.155, 0.105, 24); wheelGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.118, 20); hubGeo.rotateZ(Math.PI / 2);
  const bandGeo = new THREE.CylinderGeometry(0.159, 0.159, 0.025, 24); bandGeo.rotateZ(Math.PI / 2);
  scrollWheel.add(
    makeMesh(wheelGeo, PAL.slate, { edgeThreshold: 26 }),
    makeMesh(hubGeo, PAL.yellow, { edgeThreshold: 26 }),
    makeMesh(bandGeo, PAL.cyan, { edges: false })
  );
  root.add(scrollWheel);

  const topShell = new THREE.Group();
  const palm = makeMesh(roundBoxGeo(1.06, 0.26, 1.02, 0.44, 0.045, 7), PAL.cream, { castShadow: true, transparent: true, opacity: 1, edgeThreshold: 24 });
  palm.position.set(0, 0.32, 0.32);
  addHull(palm, 1.035, PAL.ink, 1);
  const stripe = makeMesh(roundBoxGeo(1.08, 0.06, 0.72, 0.025, 0.005, 4), accentColor, { transparent: true, opacity: 1, edgeThreshold: 28 });
  stripe.position.set(0, 0.26, 0.36);

  const leftBtnGroup = new THREE.Group();
  leftBtnGroup.position.set(-0.26, 0.32, -0.40);
  const leftBtn = makeMesh(roundBoxGeo(0.47, 0.11, 0.80, 0.16, 0.02, 6), PAL.white, { castShadow: true, transparent: true, opacity: 1, edgeThreshold: 24 });
  const leftAccent = makeMesh(roundBoxGeo(0.32, 0.032, 0.07, 0.015, 0.004, 3), PAL.cyan, { transparent: true, opacity: 1, edgeThreshold: 30 });
  leftAccent.position.set(0, 0.056, -0.26);
  leftBtnGroup.add(leftBtn, leftAccent);
  const rightBtn = makeMesh(roundBoxGeo(0.47, 0.11, 0.80, 0.16, 0.02, 6), PAL.white, { castShadow: true, transparent: true, opacity: 1, edgeThreshold: 24 });
  rightBtn.position.set(0.26, 0.32, -0.40);
  topShell.add(palm, stripe, leftBtnGroup, rightBtn);
  root.add(topShell);

  const clickRingMat = flatMat(PAL.cyan, { transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const clickRing = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.22, 32), clickRingMat);
  clickRing.rotation.x = -Math.PI / 2; clickRing.position.set(-0.26, 0.45, -0.44);
  const clickRing2Mat = flatMat(PAL.yellow, { transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const clickRing2 = new THREE.Mesh(new THREE.RingGeometry(0.10, 0.15, 32), clickRing2Mat);
  clickRing2.rotation.x = -Math.PI / 2; clickRing2.position.set(-0.26, 0.46, -0.44);
  root.add(clickRing, clickRing2);

  exploded
    .addPart('bottomShell', bottomShell, { offset: [0, -0.14, 0], order: 0, label: 'BASE', labelOffset: [0.42, -0.02, 0.38], labelStyle: { bg: '#263B52', fg: '#FFFFFF', size: 28 } })
    .addPart('pcb', pcb, { offset: [0, 0.16, 0], order: 1, label: 'PCB', labelOffset: [0.42, 0.18, 0.56], labelStyle: { bg: '#5BAE6A', fg: '#FFFFFF', size: 32 } })
    .addPart('switch', switchGroup, { offset: [-0.08, 0.44, -0.04], order: 2, label: 'SWITCH', labelOffset: [-0.15, 0.38, -0.05], labelStyle: { bg: '#FFD43B', fg: '#1A1A1E', size: 36 } })
    .addPart('scrollWheel', scrollWheel, { offset: [0, 0.72, 0.08], order: 3, label: 'WHEEL', labelOffset: [0.34, 0.16, 0], labelStyle: { bg: '#4FD1E8', fg: '#1A1A1E', size: 28 } })
    .addPart('topShell', topShell, { offset: [0.18, 1.32, 0.38], order: 4, fadeAtExplode: 0.14 });

  exploded.signalCurve = signalCurve;
  exploded.cableStartLocal = new THREE.Vector3(0, 0.14, -0.84);
  exploded.setClick = function (pressAmount = 0, pulsePhase = 0, switchGlow = 0) {
    const p = clamp01(pressAmount);
    leftBtnGroup.position.y = 0.32 - p * 0.065;
    leftBtnGroup.rotation.x = p * 0.09;
    leftBtn.material.color.setHex(p > 0.25 ? 0xD9F8FF : PAL.white);
    plunger.position.y = 0.09 - p * 0.045;
    plungerMat.emissiveIntensity = clamp01(switchGlow) * 0.65;
    swRingMat.opacity = clamp01(switchGlow) * (0.65 + 0.3 * Math.sin(pulsePhase * 10));
    swRing.scale.setScalar(1 + 0.16 * Math.sin(pulsePhase * 8) * clamp01(switchGlow));
    if (pulsePhase > 0 && pulsePhase < 1) {
      clickRingMat.opacity = (1 - pulsePhase) * 0.92;
      clickRing.scale.setScalar(1 + pulsePhase * 4.2);
      clickRing2Mat.opacity = Math.max(0, 1 - pulsePhase * 1.25) * 0.85;
      clickRing2.scale.setScalar(1 + pulsePhase * 2.8);
    } else {
      clickRingMat.opacity = 0; clickRing2Mat.opacity = 0;
    }
    signalGlowTube.material.opacity = clamp01(switchGlow) * 0.95;
  };
  return exploded;
}

// ── 3. Standalone Exploded CPU (Socket, Substrate, Silicon Die, IHS Lid) ───
export function createCPU3D({ label = 'CPU', blocks = null } = {}) {
  const root = new THREE.Group();
  const exploded = new ExplodedObject(root, 'cpu');

  const socket = makeMesh(roundBoxGeo(0.76, 0.08, 0.76, 0.05, 0.008, 3), PAL.grayDark, { edgeThreshold: 24 });
  root.add(socket);

  const substrate = new THREE.Group();
  substrate.add(makeMesh(roundBoxGeo(0.66, 0.07, 0.66, 0.04, 0.008, 3), PAL.green, { edgeThreshold: 24 }));
  for (let i = 0; i < 6; i++) {
    const off = -0.24 + i * 0.096;
    const p1 = makeMesh(new THREE.BoxGeometry(0.04, 0.025, 0.035), PAL.yellow, { edges: false }); p1.position.set(off, 0.042, 0.29);
    const p2 = p1.clone(); p2.position.z = -0.29;
    const p3 = makeMesh(new THREE.BoxGeometry(0.035, 0.025, 0.04), PAL.yellow, { edges: false }); p3.position.set(0.29, 0.042, off);
    const p4 = p3.clone(); p4.position.x = -0.29;
    substrate.add(p1, p2, p3, p4);
  }
  root.add(substrate);

  const die = new THREE.Group();
  die.add(makeMesh(roundBoxGeo(0.46, 0.06, 0.46, 0.03, 0.005, 3), PAL.slate, { edgeThreshold: 24 }));
  const blockDefs = blocks || [
    [-0.105, -0.105, 0.17, 0.17, PAL.cyan],
    [ 0.105, -0.105, 0.17, 0.17, PAL.yellow],
    [-0.105,  0.105, 0.17, 0.17, PAL.greenLight],
    [ 0.105,  0.105, 0.17, 0.17, PAL.red],
    [ 0,      0,     0.11, 0.11, PAL.blue],
  ];
  const logicBlocks = blockDefs.map(([bx, bz, bw, bd, col]) => {
    const mat = toonMat(col, { emissive: col, emissiveIntensity: 0.10 });
    const mesh = new THREE.Mesh(roundBoxGeo(bw, 0.06, bd, 0.02, 0.005, 3), mat);
    addEdges(mesh, { threshold: 26, color: PAL.ink });
    mesh.position.set(bx, 0.045, bz);
    die.add(mesh);
    return { mesh, mat };
  });
  root.add(die);

  const ihs = new THREE.Group();
  ihs.position.set(0, 0.09, 0);
  const ihsPlate = makeMesh(roundBoxGeo(0.60, 0.08, 0.60, 0.06, 0.012, 4), PAL.gray, { transparent: true, opacity: 1, edgeThreshold: 24 });
  const ihsLbl = new THREE.Mesh(
    new THREE.PlaneGeometry(0.44, 0.25),
    new THREE.MeshBasicMaterial({ map: labelCanvasTex(label, { w: 256, h: 144, bg: '#263B52', fg: '#FFFFFF', border: '#4FD1E8', fontSize: 78 }), transparent: true, opacity: 1 })
  );
  ihsLbl.rotation.x = -Math.PI / 2; ihsLbl.position.set(0, 0.048, 0);
  ihs.add(ihsPlate, ihsLbl);
  root.add(ihs);

  exploded
    .addPart('socket', socket, { offset: [0, -0.22, 0], order: 0, label: 'SOCKET', labelOffset: [0.5, 0, 0], labelStyle: { bg: '#8C9BAA', fg: '#FFFFFF', size: 28 } })
    .addPart('substrate', substrate, { offset: [0, 0.08, 0], order: 1, label: 'SUBSTRATE', labelOffset: [-0.55, 0.05, 0], labelStyle: { bg: '#5BAE6A', fg: '#FFFFFF', size: 28 } })
    .addPart('die', die, { offset: [0, 0.42, 0], order: 2, label: 'SILICON DIE', labelOffset: [0, 0.22, -0.35], labelStyle: { bg: '#FFD43B', fg: '#1A1A1E', size: 34 } })
    .addPart('ihs', ihs, { offset: [0, 0.92, -0.18], order: 3, fadeAtExplode: 0.22 });

  exploded.pulseBlocks = (wave = -1) => {
    logicBlocks.forEach((b, i) => {
      if (wave < 0) { b.mat.emissiveIntensity = 0.1; b.mesh.scale.setScalar(1); return; }
      const lit = clamp01(1.3 - Math.abs(wave * logicBlocks.length - i) * 0.78);
      b.mat.emissiveIntensity = 0.1 + lit * 0.85;
      b.mesh.scale.setScalar(1 + lit * 0.15);
    });
  };
  return exploded;
}

// ── 4. Monitor with Live Dynamic CanvasTexture UI ───────────────────────────
export function createMonitor3D({ osTitle = 'HowThingsCompute OS', onDrawScreen = null } = {}) {
  const root = new THREE.Group();
  const standBase = makeMesh(roundBoxGeo(1.45, 0.10, 0.88, 0.18, 0.015, 5), PAL.slate, { castShadow: true, edgeThreshold: 26 });
  standBase.position.set(0, 0.05, 0);
  const standTrim = makeMesh(roundBoxGeo(1.18, 0.03, 0.62, 0.12, 0.005, 4), PAL.blue, { edgeThreshold: 30 });
  standTrim.position.set(0, 0.105, 0);
  const standNeck = makeMesh(roundBoxGeo(0.26, 0.72, 0.14, 0.05, 0.01, 4), PAL.slateMid, { castShadow: true, edgeThreshold: 24 });
  standNeck.position.set(0, 0.42, -0.18);
  const bezel = makeMesh(roundBoxGeo(3.25, 2.02, 0.18, 0.16, 0.025, 6), PAL.slate, { castShadow: true, edgeThreshold: 22 });
  bezel.position.set(0, 1.48, 0.02);
  addHull(bezel, 1.022, PAL.ink, 1);
  const chin = makeMesh(roundBoxGeo(3.05, 0.10, 0.20, 0.04, 0.006, 4), PAL.blue, { edgeThreshold: 30 });
  chin.position.set(0, 0.62, 0.025);
  root.add(standBase, standTrim, standNeck, bezel, chin);

  const scrCv = document.createElement('canvas'); scrCv.width = 640; scrCv.height = 384;
  const sctx = scrCv.getContext('2d');
  const scrTex = new THREE.CanvasTexture(scrCv); scrTex.colorSpace = THREE.SRGBColorSpace;
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.96, 1.72), new THREE.MeshBasicMaterial({ map: scrTex }));
  screenMesh.position.set(0, 1.53, 0.118);
  root.add(screenMesh);

  function drawScreen(state = {}) {
    if (onDrawScreen) { onDrawScreen(sctx, 640, 384, state); scrTex.needsUpdate = true; return; }
    const { cursorProgress = 0, clicked = false, ripple = 0, idleTime = 0, buttonLabel = 'CLICK ME', doneLabel = 'DONE! ✓' } = state;
    const W = 640, H = 384;
    sctx.fillStyle = '#DCEEF7'; sctx.fillRect(0, 0, W, H);
    sctx.fillStyle = '#C8E4F3'; sctx.beginPath(); sctx.arc(540, 80, 110, 0, Math.PI * 2); sctx.fill();
    sctx.fillStyle = '#E8F4FA'; sctx.beginPath(); sctx.arc(90, 320, 130, 0, Math.PI * 2); sctx.fill();
    sctx.fillStyle = '#1E3550'; sctx.fillRect(0, 0, W, 38);
    ['#E04F5F', '#FFD43B', '#5BAE6A'].forEach((c, i) => { sctx.fillStyle = c; sctx.beginPath(); sctx.arc(24 + i * 24, 19, 7, 0, Math.PI * 2); sctx.fill(); });
    sctx.fillStyle = '#FFFFFF'; sctx.font = '900 18px Inter, sans-serif'; sctx.textAlign = 'right'; sctx.textBaseline = 'middle';
    sctx.fillText(osTitle, W - 20, 20);
    const wx = 104, wy = 68, ww = 432, wh = 264;
    sctx.fillStyle = '#1A1A1E'; sctx.beginPath(); sctx.roundRect(wx + 8, wy + 8, ww, wh, 22); sctx.fill();
    sctx.fillStyle = '#FFFFFF'; sctx.beginPath(); sctx.roundRect(wx, wy, ww, wh, 22); sctx.fill();
    sctx.strokeStyle = '#1A1A1E'; sctx.lineWidth = 7; sctx.stroke();
    sctx.fillStyle = '#263B52'; sctx.beginPath(); sctx.roundRect(wx, wy, ww, 44, [22, 22, 0, 0]); sctx.fill();
    sctx.fillStyle = '#FFD43B'; sctx.font = '900 20px Inter, sans-serif'; sctx.textAlign = 'left';
    sctx.fillText(clicked ? 'EVENT: CLICK ✓' : 'APP WINDOW', wx + 22, wy + 23);
    const bx = W / 2, by = wy + 158;
    if (ripple > 0 && ripple < 1) {
      sctx.strokeStyle = `rgba(79,209,232,${(1 - ripple) * 0.95})`; sctx.lineWidth = 10 * (1 - ripple * 0.5);
      sctx.beginPath(); sctx.arc(bx, by, 54 + ripple * 135, 0, Math.PI * 2); sctx.stroke();
      sctx.strokeStyle = `rgba(255,212,59,${(1 - ripple) * 0.9})`; sctx.lineWidth = 7 * (1 - ripple * 0.5);
      sctx.beginPath(); sctx.arc(bx, by, 38 + ripple * 96, 0, Math.PI * 2); sctx.stroke();
    }
    const sc = ripple > 0 && ripple < 0.25 ? 0.91 : (clicked ? easeOutBack(Math.min(1, ripple * 2.5), 1.4) * 0.04 + 1.0 : 1.0);
    sctx.save(); sctx.translate(bx, by); sctx.scale(sc, sc);
    sctx.fillStyle = '#1A1A1E'; sctx.beginPath(); sctx.roundRect(-124, -33, 248, 80, 40); sctx.fill();
    sctx.fillStyle = clicked ? '#5BAE6A' : '#3A7BD5'; sctx.beginPath(); sctx.roundRect(-124, -40, 248, 80, 40); sctx.fill();
    sctx.strokeStyle = '#1A1A1E'; sctx.lineWidth = 7; sctx.stroke();
    sctx.fillStyle = '#FFFFFF'; sctx.font = '900 32px Inter, sans-serif'; sctx.textAlign = 'center';
    sctx.fillText(clicked ? doneLabel : buttonLabel, 0, 2);
    sctx.restore();
    const cx = lerp(175, bx + 28, easeInOutCubic(cursorProgress));
    const cy = lerp(128, by + 16, easeInOutCubic(cursorProgress)) + (clicked ? 0 : Math.sin(idleTime * 2.8) * 3);
    sctx.save(); sctx.translate(cx, cy); sctx.scale(ripple > 0 && ripple < 0.22 ? 0.85 : 1.05, ripple > 0 && ripple < 0.22 ? 0.85 : 1.05);
    sctx.beginPath(); sctx.moveTo(0, 0); sctx.lineTo(0, 56); sctx.lineTo(15, 42); sctx.lineTo(27, 65); sctx.lineTo(38, 59); sctx.lineTo(26, 36); sctx.lineTo(44, 34); sctx.closePath();
    sctx.fillStyle = '#FFFFFF'; sctx.fill(); sctx.strokeStyle = '#1A1A1E'; sctx.lineWidth = 6; sctx.lineJoin = 'round'; sctx.stroke();
    sctx.restore();
    scrTex.needsUpdate = true;
  }
  drawScreen({});

  const ex = new ExplodedObject(root, 'monitor');
  ex.drawScreen = drawScreen;
  ex.cablePortLocal = new THREE.Vector3(0, 0.65, -0.18);
  return ex;
}

// ── 5. RAM Stick (Exploded: PCB + DRAM Chips + Heat Spreader) ───────────────
export function createRAM3D() {
  const root = new THREE.Group();
  const exploded = new ExplodedObject(root, 'ram');
  const pcb = new THREE.Group();
  pcb.add(makeMesh(roundBoxGeo(1.85, 0.62, 0.08, 0.04, 0.008, 3), PAL.greenLight, { edgeThreshold: 24 }));
  for (let i = 0; i < 12; i++) {
    const pin = makeMesh(new THREE.BoxGeometry(0.10, 0.08, 0.09), PAL.yellow, { edges: false });
    pin.position.set(-0.78 + i * 0.142, -0.33, 0);
    pcb.add(pin);
  }
  for (let i = 0; i < 4; i++) {
    const chip = makeMesh(roundBoxGeo(0.28, 0.34, 0.06, 0.025, 0.004, 2), PAL.slate, { edgeThreshold: 24 });
    chip.position.set(-0.58 + i * 0.39, 0.04, 0.06);
    pcb.add(chip);
  }
  const spreader = makeMesh(roundBoxGeo(1.92, 0.70, 0.06, 0.05, 0.008, 3), PAL.blue, { transparent: true, opacity: 1, edgeThreshold: 24 });
  spreader.position.set(0, 0.05, 0.12);
  const bar = makeMesh(roundBoxGeo(1.86, 0.10, 0.10, 0.03, 0.005, 2), PAL.yellow, { edgeThreshold: 26 });
  bar.position.set(0, 0.38, 0.12);
  spreader.add(bar);
  root.add(pcb, spreader);

  exploded
    .addPart('pcb', pcb, { offset: [0, 0, -0.15], order: 0, label: 'DRAM', labelOffset: [0, -0.52, 0], labelStyle: { bg: '#5BAE6A', fg: '#FFFFFF', size: 30 } })
    .addPart('spreader', spreader, { offset: [0, 0.42, 0.32], order: 1, fadeAtExplode: 0.45, label: 'HEATSINK', labelOffset: [0, 0.48, 0], labelStyle: { bg: '#3A7BD5', fg: '#FFFFFF', size: 28 } });
  return exploded;
}

// ── 6. NVMe SSD (Exploded: PCB, Controller, NAND Flash, Heatsink) ───────────
export function createSSD3D() {
  const root = new THREE.Group();
  const exploded = new ExplodedObject(root, 'ssd');
  const pcb = makeMesh(roundBoxGeo(2.05, 0.07, 0.72, 0.04, 0.008, 3), PAL.moboBlue, { edgeThreshold: 24 });
  const ctrl = makeMesh(roundBoxGeo(0.36, 0.07, 0.36, 0.03, 0.005, 3), PAL.slate, { edgeThreshold: 22 });
  ctrl.position.set(-0.52, 0.07, 0);
  const nand = new THREE.Group();
  for (let i = 0; i < 2; i++) {
    const ch = makeMesh(roundBoxGeo(0.42, 0.07, 0.50, 0.03, 0.005, 3), PAL.yellow, { edgeThreshold: 22 });
    ch.position.set(0.10 + i * 0.54, 0.07, 0);
    nand.add(ch);
  }
  const lid = makeMesh(roundBoxGeo(2.02, 0.08, 0.70, 0.05, 0.01, 3), PAL.red, { transparent: true, opacity: 1, edgeThreshold: 24 });
  lid.position.set(0, 0.14, 0);
  root.add(pcb, ctrl, nand, lid);

  exploded
    .addPart('pcb', pcb, { offset: [0, -0.18, 0], order: 0, label: 'NVMe PCB', labelOffset: [0, -0.25, 0.45], labelStyle: { bg: '#3A7BD5', fg: '#FFFFFF', size: 28 } })
    .addPart('controller', ctrl, { offset: [0, 0.22, 0], order: 1, label: 'CONTROLLER', labelOffset: [0, 0.32, 0], labelStyle: { bg: '#4FD1E8', fg: '#1A1A1E', size: 28 } })
    .addPart('nand', nand, { offset: [0, 0.28, 0], order: 2, label: 'NAND FLASH', labelOffset: [0.38, 0.36, 0], labelStyle: { bg: '#FFD43B', fg: '#1A1A1E', size: 28 } })
    .addPart('heatsink', lid, { offset: [0, 0.78, -0.1], order: 3, fadeAtExplode: 0.35 });
  return exploded;
}

// ── 7. Smartphone (Exploded: Back, Battery, LogicBoard+SoC, Display) ────────
export function createSmartphone3D() {
  const root = new THREE.Group();
  const exploded = new ExplodedObject(root, 'smartphone');
  const back = makeMesh(roundBoxGeo(1.02, 2.02, 0.08, 0.16, 0.015, 5), PAL.slate, { edgeThreshold: 24 });
  const bump = makeMesh(roundBoxGeo(0.42, 0.44, 0.08, 0.08, 0.01, 4), PAL.slateLight, { edgeThreshold: 24 });
  bump.position.set(-0.22, 0.68, -0.06); back.add(bump);
  const battery = makeMesh(roundBoxGeo(0.84, 1.05, 0.09, 0.06, 0.01, 3), PAL.yellow, { edgeThreshold: 24 });
  battery.position.set(0, -0.32, 0.08);
  const logic = makeMesh(roundBoxGeo(0.84, 0.68, 0.06, 0.05, 0.008, 3), PAL.green, { edgeThreshold: 24 });
  logic.position.set(0, 0.54, 0.08);
  const soc = makeMesh(roundBoxGeo(0.32, 0.32, 0.06, 0.03, 0.005, 3), PAL.slate, { edgeThreshold: 22 });
  soc.position.set(0.08, 0, 0.05); logic.add(soc);
  const display = makeMesh(roundBoxGeo(0.98, 1.98, 0.07, 0.15, 0.012, 5), PAL.cyan, { transparent: true, opacity: 1, edgeThreshold: 24 });
  display.position.set(0, 0, 0.22);
  root.add(back, battery, logic, display);

  exploded
    .addPart('back', back, { offset: [0, 0, -0.58], order: 0 })
    .addPart('battery', battery, { offset: [0, -0.1, 0], order: 1, label: 'BATTERY', labelOffset: [0.55, 0, 0], labelStyle: { bg: '#FFD43B', fg: '#1A1A1E', size: 28 } })
    .addPart('logic', logic, { offset: [0, 0.15, 0.05], order: 2, label: 'SoC / PCB', labelOffset: [-0.55, 0.1, 0], labelStyle: { bg: '#5BAE6A', fg: '#FFFFFF', size: 28 } })
    .addPart('display', display, { offset: [0, 0, 0.72], order: 3, fadeAtExplode: 0.42, label: 'TOUCHSCREEN', labelOffset: [0, 1.15, 0], labelStyle: { bg: '#4FD1E8', fg: '#1A1A1E', size: 30 } });
  return exploded;
}

// ── 8. Mechanical Keyboard Switch (Exploded: PCB, Housing, Stem, Keycap) ────
export function createKeyboard3D() {
  const root = new THREE.Group();
  const exploded = new ExplodedObject(root, 'keyboard');
  const pcb = makeMesh(roundBoxGeo(1.35, 0.10, 1.35, 0.08, 0.01, 4), PAL.green, { edgeThreshold: 24 });
  const housing = makeMesh(roundBoxGeo(0.76, 0.34, 0.76, 0.06, 0.01, 3), PAL.slate, { edgeThreshold: 24 });
  housing.position.set(0, 0.22, 0);
  const stem = makeMesh(roundBoxGeo(0.32, 0.30, 0.32, 0.04, 0.008, 3), PAL.red, { edgeThreshold: 22 });
  stem.position.set(0, 0.48, 0);
  const keycap = makeMesh(roundBoxGeo(0.86, 0.36, 0.86, 0.12, 0.02, 4), PAL.cream, { transparent: true, opacity: 1, edgeThreshold: 24 });
  keycap.position.set(0, 0.78, 0);
  root.add(pcb, housing, stem, keycap);

  exploded
    .addPart('pcb', pcb, { offset: [0, -0.25, 0], order: 0, label: 'PCB', labelOffset: [0.68, 0, 0], labelStyle: { bg: '#5BAE6A', fg: '#FFFFFF', size: 30 } })
    .addPart('housing', housing, { offset: [0, 0.15, 0], order: 1 })
    .addPart('stem', stem, { offset: [0, 0.56, 0], order: 2, label: 'SWITCH STEM', labelOffset: [-0.62, 0.08, 0], labelStyle: { bg: '#E04F5F', fg: '#FFFFFF', size: 28 } })
    .addPart('keycap', keycap, { offset: [0, 1.08, 0], order: 3, fadeAtExplode: 0.48, label: 'KEYCAP', labelOffset: [0, 0.38, 0], labelStyle: { bg: '#FFD43B', fg: '#1A1A1E', size: 30 } });
  return exploded;
}

// ── 9. Wi-Fi Router (Exploded: Base, PCB/SoC, Lid, Antennas) ────────────────
export function createRouter3D() {
  const root = new THREE.Group();
  const exploded = new ExplodedObject(root, 'router');
  const body = makeMesh(roundBoxGeo(1.95, 0.34, 1.15, 0.12, 0.02, 4), PAL.slate, { edgeThreshold: 24 });
  const pcb = makeMesh(roundBoxGeo(1.65, 0.06, 0.88, 0.04, 0.008, 3), PAL.green, { edgeThreshold: 24 });
  pcb.position.set(0, 0.06, 0);
  const lid = makeMesh(roundBoxGeo(1.95, 0.12, 1.15, 0.12, 0.02, 4), PAL.white, { transparent: true, opacity: 1, edgeThreshold: 24 });
  lid.position.set(0, 0.22, 0);
  const ants = new THREE.Group();
  for (const ax of [-0.68, 0, 0.68]) {
    const a = makeMesh(new THREE.CylinderGeometry(0.055, 0.065, 1.15, 14), PAL.blue, { edgeThreshold: 26 });
    a.position.set(ax, 0.65, -0.45);
    ants.add(a);
  }
  root.add(body, pcb, lid, ants);
  exploded
    .addPart('body', body, { offset: [0, -0.22, 0], order: 0 })
    .addPart('pcb', pcb, { offset: [0, 0.20, 0], order: 1, label: 'Wi-Fi SoC', labelOffset: [0.85, 0.1, 0], labelStyle: { bg: '#5BAE6A', fg: '#FFFFFF', size: 28 } })
    .addPart('lid', lid, { offset: [0, 0.68, 0], order: 2, fadeAtExplode: 0.42 })
    .addPart('antennas', ants, { offset: [0, 0.35, -0.35], order: 3, label: 'ANTENNAS', labelOffset: [0, 0.95, 0], labelStyle: { bg: '#4FD1E8', fg: '#1A1A1E', size: 28 } });
  return exploded;
}

// ── 10. USB Connector Cutaway (Housing + 4 Pins: VBUS, D-, D+, GND) ─────────
export function createUSBConnector3D() {
  const root = new THREE.Group();
  const exploded = new ExplodedObject(root, 'usb');
  const pins = new THREE.Group();
  [PAL.red, PAL.cyan, PAL.yellow, PAL.slate].forEach((c, i) => {
    const p = makeMesh(roundBoxGeo(0.10, 0.06, 0.92, 0.02, 0.004, 2), c, { edgeThreshold: 28 });
    p.position.set(-0.27 + i * 0.18, 0, -0.1);
    pins.add(p);
  });
  const shell = makeMesh(roundBoxGeo(0.95, 0.36, 1.05, 0.08, 0.014, 4), PAL.blue, { transparent: true, opacity: 1, edgeThreshold: 24 });
  root.add(pins, shell);
  exploded
    .addPart('pins', pins, { offset: [0, 0, 0], order: 0, label: 'D+ / D- PINS', labelOffset: [0, 0.36, 0], labelStyle: { bg: '#4FD1E8', fg: '#1A1A1E', size: 30 } })
    .addPart('shell', shell, { offset: [0, 0.56, 0], order: 1, fadeAtExplode: 0.25 });
  return exploded;
}

// ── 11. Desktop PC Tower + Motherboard + USB Ctrl + CPU + RAM + GPU ─────────
export function createPCTower3D({ accentColor = PAL.blue } = {}) {
  const root = new THREE.Group();
  const W = 1.28, H = 2.72, D = 2.38;

  const chassis = new THREE.Group();
  const base = makeMesh(roundBoxGeo(W, 0.14, D, 0.10, 0.012, 4), PAL.slate, { castShadow: true, edgeThreshold: 26 });
  base.position.set(0, 0.07, 0);
  const top = makeMesh(roundBoxGeo(W, 0.14, D, 0.10, 0.012, 4), PAL.slate, { castShadow: true, edgeThreshold: 26 });
  top.position.set(0, H - 0.07, 0);
  const backWall = makeMesh(roundBoxGeo(W, H, 0.12, 0.08, 0.01, 4), PAL.slateMid, { castShadow: true, edgeThreshold: 26 });
  backWall.position.set(0, H / 2, -D / 2 + 0.06);
  const leftWall = makeMesh(roundBoxGeo(0.12, H, D, 0.08, 0.01, 4), PAL.slateMid, { castShadow: true, edgeThreshold: 26 });
  leftWall.position.set(-W / 2 + 0.06, H / 2, 0);

  const frontAssembly = new THREE.Group();
  const frontWall = makeMesh(roundBoxGeo(W, H, 0.16, 0.10, 0.014, 4), PAL.slate, { castShadow: true, transparent: true, opacity: 1, edgeThreshold: 24 });
  frontWall.position.set(0, H / 2, D / 2 - 0.08);
  const frontStripe = makeMesh(roundBoxGeo(0.14, H - 0.34, 0.04, 0.05, 0.006, 3), accentColor, { transparent: true, opacity: 1, edgeThreshold: 30 });
  frontStripe.position.set(0.32, H / 2, D / 2 + 0.01);
  const powerLed = makeMesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 16), PAL.cyan, { flat: true, transparent: true, opacity: 1, edgeThreshold: 30 });
  powerLed.rotation.x = Math.PI / 2; powerLed.position.set(0.32, H - 0.34, D / 2 + 0.02);
  for (let i = 0; i < 4; i++) {
    const slat = makeMesh(roundBoxGeo(0.46, 0.06, 0.04, 0.02, 0.005, 2), PAL.slateLight, { transparent: true, opacity: 1, edgeThreshold: 30 });
    slat.position.set(-0.18, 0.56 + i * 0.16, D / 2 + 0.01);
    frontAssembly.add(slat);
  }
  frontAssembly.add(frontWall, frontStripe, powerLed);
  chassis.add(frontAssembly);

  for (const fx of [-0.42, 0.42]) {
    for (const fz of [-0.88, 0.88]) {
      const foot = makeMesh(roundBoxGeo(0.22, 0.08, 0.22, 0.04, 0.006, 3), PAL.ink, { edges: false });
      foot.position.set(fx, -0.02, fz); chassis.add(foot);
    }
  }
  const usbPort = makeMesh(roundBoxGeo(0.18, 0.22, 0.26, 0.03, 0.006, 3), accentColor, { edgeThreshold: 26 });
  usbPort.position.set(W / 2 - 0.04, 0.72, D / 2 - 0.38);
  const usbInner = makeMesh(new THREE.BoxGeometry(0.04, 0.10, 0.14), PAL.cyan, { flat: true, edges: false });
  usbInner.position.set(W / 2 + 0.04, 0.72, D / 2 - 0.38);
  chassis.add(base, top, backWall, leftWall, usbPort, usbInner);
  root.add(chassis);

  const sidePanel = new THREE.Group();
  const panelFrame = makeMesh(roundBoxGeo(0.08, H - 0.12, D - 0.12, 0.08, 0.012, 4), PAL.slateMid, { transparent: true, opacity: 1, edgeThreshold: 24 });
  panelFrame.position.set(W / 2 - 0.04, H / 2, 0);
  const windowGlass = new THREE.Mesh(roundBoxGeo(0.03, H - 0.54, D - 0.56, 0.10, 0.005, 4), flatMat(PAL.skyBlue, { transparent: true, opacity: 0.34, depthWrite: false }));
  windowGlass.position.set(W / 2 + 0.002, H / 2 + 0.04, 0);
  addEdges(windowGlass, { color: PAL.ink, threshold: 26, opacity: 0.8, transparent: true });
  windowGlass.userData.baseOpacity = 0.34;
  sidePanel.add(panelFrame, windowGlass);
  root.add(sidePanel);

  // Motherboard group facing +X inside the tower
  const mobo = new THREE.Group(); mobo.position.set(-0.34, 1.38, -0.02);
  mobo.add(makeMesh(roundBoxGeo(0.08, 2.08, 1.88, 0.08, 0.01, 4), PAL.moboBlue, { edgeThreshold: 24 }));
  const usbCtrl = makeMesh(roundBoxGeo(0.10, 0.38, 0.38, 0.03, 0.006, 3), PAL.slate, { edgeThreshold: 22 });
  usbCtrl.position.set(0.11, -0.22, -0.50);
  const cpuPkg = createCPU3D();
  cpuPkg.root.rotation.z = -Math.PI / 2;
  cpuPkg.root.position.set(0.12, 0.38, -0.02);
  const ramGroup = new THREE.Group(); ramGroup.position.set(0.16, 0.36, 0.56);
  for (let s = 0; s < 2; s++) {
    const rBody = makeMesh(roundBoxGeo(0.24, 0.86, 0.08, 0.025, 0.006, 3), PAL.greenLight, { edgeThreshold: 24 });
    rBody.position.set(0, 0, s * 0.19); ramGroup.add(rBody);
    const rTop = makeMesh(roundBoxGeo(0.06, 0.80, 0.09, 0.02, 0.004, 2), PAL.yellow, { edges: false });
    rTop.position.set(0.125, 0, s * 0.19); ramGroup.add(rTop);
  }
  const gpuGroup = makeMesh(roundBoxGeo(0.56, 0.24, 1.38, 0.045, 0.008, 4), PAL.red, { edgeThreshold: 24 });
  gpuGroup.position.set(0.32, -0.58, 0.10);
  mobo.add(usbCtrl, cpuPkg.root, ramGroup, gpuGroup);
  root.add(mobo);

  const ex = new ExplodedObject(root, 'pc');
  ex.mobo = mobo; ex.usbCtrl = usbCtrl; ex.cpu = cpuPkg; ex.ram = ramGroup; ex.gpu = gpuGroup;
  ex.usbPortLocal = new THREE.Vector3(W / 2 - 0.06, 0.72, D / 2 - 0.38);
  ex.gpuOutLocal = new THREE.Vector3(-0.18, 0.80, -D / 2 - 0.08);
  ex.addPart('sidePanel', sidePanel, { offset: [0.52, 1.55, -0.45], order: 0, fadeAtExplode: 0.0 })
    .addPart('mobo', mobo, { offset: [0.45, 0.15, 0.45], order: 1 })
    .addPart('usbCtrl', usbCtrl, { offset: [0.24, -0.04, -0.06], order: 2, label: 'USB CTRL', labelOffset: [-0.08, -0.44, -0.32], labelStyle: { bg: '#4FD1E8', fg: '#1A1A1E', size: 30 } })
    .addPart('cpu', cpuPkg.root, { offset: [0.18, 0.06, 0], order: 3, label: 'CPU', labelOffset: [0.16, 0.52, 0], labelStyle: { bg: '#FFD43B', fg: '#1A1A1E', size: 34 } })
    .addPart('ram', ramGroup, { offset: [0.28, 0.05, 0.08], order: 4, label: 'RAM', labelOffset: [0.18, 0.58, 0.12], labelStyle: { bg: '#5BAE6A', fg: '#FFFFFF', size: 30 } })
    .addPart('gpu', gpuGroup, { offset: [0.26, -0.10, 0.04], order: 5, label: 'GPU', labelOffset: [0.36, -0.18, 0.44], labelStyle: { bg: '#E04F5F', fg: '#FFFFFF', size: 30 } });
  ex.setFrontCutaway = (alpha) => setGroupOpacity(frontAssembly, alpha);
  return ex;
}
