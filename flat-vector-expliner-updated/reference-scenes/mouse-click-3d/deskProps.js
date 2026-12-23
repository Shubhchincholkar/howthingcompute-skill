// Flat-vector-in-3D Desktop Props: Desk slab, Mouse (exploded layers!), Mousepad, Monitor (with live CanvasTexture UI).
import * as THREE from '../../vendor/three.module.js';
import {
  PAL, toonMat, flatMat, makeMesh, addEdges, addHull, roundBoxGeo,
  labelCanvasTex, clamp01, easeInOutCubic, easeOutBack, lerp,
} from './utils.js';

// ── Desk slab + mouse pad ───────────────────────────────────────────────────
export function buildDesk() {
  const g = new THREE.Group();
  const top = makeMesh(roundBoxGeo(9.6, 0.24, 5.4, 0.28, 0.02, 5), PAL.deskTop, {
    receiveShadow: true,
    edgeThreshold: 30,
  });
  top.position.set(0, -0.12, -0.2);
  g.add(top);

  const apron = makeMesh(roundBoxGeo(9.3, 0.22, 5.1, 0.24, 0.01, 4), PAL.deskEdge, {
    edgeThreshold: 30,
  });
  apron.position.set(0, -0.34, -0.2);
  g.add(apron);

  // Subtle flat-vector mouse pad on right side
  const pad = makeMesh(roundBoxGeo(2.05, 0.032, 2.25, 0.22, 0.008, 5), PAL.deskMat, {
    edgeThreshold: 32,
  });
  pad.position.set(1.42, 0.016, 1.05);
  g.add(pad);

  // Clean shadow-catcher plane right on desk top
  const shadowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 6),
    new THREE.ShadowMaterial({ opacity: 0.14 })
  );
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.set(0, 0.003, -0.2);
  shadowFloor.receiveShadow = true;
  g.add(shadowFloor);

  return g;
}

// ── Hero Flat-Vector Mouse (Exploded-View Ready!) ───────────────────────────
export function buildMouse() {
  const root = new THREE.Group();

  // Coordinates inside mouse: forward (-Z) = buttons/cable, back (+Z) = palm, Y = up
  // 1) Bottom shell + skates + optical lens aperture
  const bottomShell = new THREE.Group();
  const basePlate = makeMesh(roundBoxGeo(1.06, 0.12, 1.72, 0.44, 0.02, 7), PAL.slate, {
    castShadow: true, edgeThreshold: 22,
  });
  basePlate.position.set(0, 0.06, 0);
  bottomShell.add(basePlate);

  // Yellow rubberized side rim stripe
  const baseTrim = makeMesh(roundBoxGeo(1.09, 0.04, 1.74, 0.45, 0.006, 7), PAL.blue, {
    edgeThreshold: 30,
  });
  baseTrim.position.set(0, 0.12, 0);
  bottomShell.add(baseTrim);

  // Optical lens dot underneath/inset
  const lensRing = makeMesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 18), PAL.cyan, { edgeThreshold: 30 });
  lensRing.position.set(0, 0.125, 0.14);
  bottomShell.add(lensRing);
  root.add(bottomShell);

  // 2) Green Flat-Vector PCB Layer
  const pcb = new THREE.Group();
  const board = makeMesh(roundBoxGeo(0.90, 0.065, 1.50, 0.36, 0.008, 6), PAL.green, {
    edgeThreshold: 26,
  });
  board.position.set(0, 0.17, 0);
  pcb.add(board);

  // Printed flat traces leading from hero switch -> MCU -> front USB cable pad
  const traceMat = flatMat(PAL.cyanBright);
  const tracePts = [
    [new THREE.Vector3(-0.24, 0.207, -0.35), new THREE.Vector3(-0.24, 0.207, -0.05), new THREE.Vector3(-0.08, 0.207, 0.05)],
    [new THREE.Vector3(0.0, 0.207, -0.10), new THREE.Vector3(0.0, 0.207, -0.46), new THREE.Vector3(0.0, 0.207, -0.72)],
    [new THREE.Vector3(0.22, 0.207, -0.32), new THREE.Vector3(0.22, 0.207, 0.0), new THREE.Vector3(0.08, 0.207, 0.06)],
  ];
  const pcbTraceMeshes = [];
  tracePts.forEach((pts) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.017, 6, false), traceMat.clone());
    tube.material.color.setHex(0x88E8AD);
    pcb.add(tube);
    pcbTraceMeshes.push(tube);
  });

  // Hero USB trace from switch to MCU to front cable exit (we animate its glow!)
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

  // Small onboard MCU chip
  const mcu = makeMesh(roundBoxGeo(0.26, 0.06, 0.26, 0.03, 0.006, 3), PAL.slate, { edgeThreshold: 22 });
  mcu.position.set(0, 0.225, 0.08);
  const mcuLbl = new THREE.Mesh(
    new THREE.PlaneGeometry(0.22, 0.12),
    new THREE.MeshBasicMaterial({ map: labelCanvasTex('MCU', { w: 128, h: 64, bg: '#1A1A1E', fg: '#4FD1E8', fontSize: 38 }) })
  );
  mcuLbl.rotation.x = -Math.PI / 2;
  mcuLbl.position.set(0, 0.258, 0.08);
  pcb.add(mcu, mcuLbl);

  // Tiny gold connector pins near cable exit
  for (let i = 0; i < 4; i++) {
    const pin = makeMesh(new THREE.BoxGeometry(0.045, 0.045, 0.08), PAL.yellow, { edgeThreshold: 28 });
    pin.position.set(-0.105 + i * 0.07, 0.22, -0.68);
    pcb.add(pin);
  }

  // Stylized optical sensor block
  const sensor = makeMesh(roundBoxGeo(0.24, 0.07, 0.20, 0.025, 0.005, 3), PAL.blue, { edgeThreshold: 24 });
  sensor.position.set(0, 0.23, 0.42);
  const sensorEye = makeMesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 16), PAL.red, { edgeThreshold: 30 });
  sensorEye.position.set(0, 0.27, 0.42);
  pcb.add(sensor, sensorEye);
  root.add(pcb);

  // 3) Hero Left-Click Microswitch (prominent & color-coded!)
  const switchGroup = new THREE.Group();
  switchGroup.position.set(-0.24, 0.255, -0.40);
  const swBody = makeMesh(roundBoxGeo(0.25, 0.13, 0.34, 0.03, 0.006, 3), PAL.slateMid, {
    edgeThreshold: 22,
  });
  switchGroup.add(swBody);

  // Gold side terminals
  for (let i = -1; i <= 1; i++) {
    const leg = makeMesh(new THREE.BoxGeometry(0.04, 0.06, 0.035), PAL.yellow, { edgeThreshold: 28 });
    leg.position.set(0, -0.055, i * 0.11);
    switchGroup.add(leg);
  }

  // Bright yellow plunger button (physically depresses on click!)
  const plungerMat = toonMat(PAL.yellow, { emissive: PAL.cyan, emissiveIntensity: 0 });
  const plunger = new THREE.Mesh(roundBoxGeo(0.11, 0.095, 0.12, 0.025, 0.006, 3), plungerMat);
  addEdges(plunger, { threshold: 24 });
  plunger.position.set(0, 0.09, -0.04);
  switchGroup.add(plunger);

  // Highlight halo ring around switch when active
  const swRingMat = flatMat(PAL.cyan, { transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false });
  const swRing = new THREE.Mesh(new THREE.RingGeometry(0.19, 0.25, 28), swRingMat);
  swRing.rotation.x = -Math.PI / 2;
  swRing.position.set(0, 0.10, 0);
  switchGroup.add(swRing);

  // Secondary right switch (muted)
  const rightSwitch = makeMesh(roundBoxGeo(0.22, 0.11, 0.30, 0.03, 0.006, 3), PAL.grayDark, { edgeThreshold: 26 });
  rightSwitch.position.set(0.24, 0.25, -0.40);
  pcb.add(rightSwitch);
  root.add(switchGroup);

  // 4) Scroll wheel assembly
  const scrollWheel = new THREE.Group();
  scrollWheel.position.set(0, 0.38, -0.37);
  const wheelGeo = new THREE.CylinderGeometry(0.155, 0.155, 0.105, 24);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelTire = makeMesh(wheelGeo, PAL.slate, { edgeThreshold: 26 });
  const hubGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.118, 20);
  hubGeo.rotateZ(Math.PI / 2);
  const wheelHub = makeMesh(hubGeo, PAL.yellow, { edgeThreshold: 26 });
  const bandGeo = new THREE.CylinderGeometry(0.159, 0.159, 0.025, 24);
  bandGeo.rotateZ(Math.PI / 2);
  const wheelBand = makeMesh(bandGeo, PAL.cyan, { edges: false });
  scrollWheel.add(wheelTire, wheelHub, wheelBand);
  root.add(scrollWheel);

  // 5) Top shell (palm body + split left/right buttons!)
  const topShell = new THREE.Group();
  const palm = makeMesh(roundBoxGeo(1.06, 0.26, 1.02, 0.44, 0.045, 7), PAL.cream, {
    castShadow: true, transparent: true, opacity: 1, edgeThreshold: 24,
  });
  palm.position.set(0, 0.32, 0.32);
  addHull(palm, 1.035, PAL.ink, 1);

  // Iconic HowThingsCompute blue side accent stripes
  const stripe = makeMesh(roundBoxGeo(1.08, 0.06, 0.72, 0.025, 0.005, 4), PAL.blue, {
    transparent: true, opacity: 1, edgeThreshold: 28,
  });
  stripe.position.set(0, 0.26, 0.36);

  // Left button (hero clickable button!)
  const leftBtnGroup = new THREE.Group();
  leftBtnGroup.position.set(-0.26, 0.32, -0.40);
  const leftBtn = makeMesh(roundBoxGeo(0.47, 0.11, 0.80, 0.16, 0.02, 6), PAL.white, {
    castShadow: true, transparent: true, opacity: 1, edgeThreshold: 24,
  });
  leftBtn.userData.baseColor = PAL.white;
  // Subtle cyan strip on front edge of left button
  const leftAccent = makeMesh(roundBoxGeo(0.32, 0.032, 0.07, 0.015, 0.004, 3), PAL.cyan, {
    transparent: true, opacity: 1, edgeThreshold: 30,
  });
  leftAccent.position.set(0, 0.056, -0.26);
  leftBtnGroup.add(leftBtn, leftAccent);

  // Right button
  const rightBtn = makeMesh(roundBoxGeo(0.47, 0.11, 0.80, 0.16, 0.02, 6), PAL.white, {
    castShadow: true, transparent: true, opacity: 1, edgeThreshold: 24,
  });
  rightBtn.position.set(0.26, 0.32, -0.40);

  topShell.add(palm, stripe, leftBtnGroup, rightBtn);
  root.add(topShell);

  // Click pulse expanding ring above the mouse button
  const clickRingMat = flatMat(PAL.cyan, { transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const clickRing = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.22, 32), clickRingMat);
  clickRing.rotation.x = -Math.PI / 2;
  clickRing.position.set(-0.26, 0.45, -0.44);
  root.add(clickRing);

  const clickRing2Mat = flatMat(PAL.yellow, { transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const clickRing2 = new THREE.Mesh(new THREE.RingGeometry(0.10, 0.15, 32), clickRing2Mat);
  clickRing2.rotation.x = -Math.PI / 2;
  clickRing2.position.set(-0.26, 0.46, -0.44);
  root.add(clickRing2);

  // Register layers for exploded-view animation
  const parts = {
    bottomShell: { obj: bottomShell, base: bottomShell.position.clone(), offset: new THREE.Vector3(0, -0.14, 0) },
    pcb:         { obj: pcb,         base: pcb.position.clone(),         offset: new THREE.Vector3(0, 0.16, 0) },
    switchGroup: { obj: switchGroup, base: switchGroup.position.clone(), offset: new THREE.Vector3(-0.08, 0.44, -0.04) },
    scrollWheel: { obj: scrollWheel, base: scrollWheel.position.clone(), offset: new THREE.Vector3(0, 0.72, 0.08) },
    topShell:    { obj: topShell,    base: topShell.position.clone(),    offset: new THREE.Vector3(0.18, 1.32, 0.38) },
  };

  function setExplode(amount, shellFade = 1.0) {
    const e = easeInOutCubic(clamp01(amount));
    for (const key of Object.keys(parts)) {
      const p = parts[key];
      p.obj.position.copy(p.base).addScaledVector(p.offset, e);
    }
    // Fade top shell meshes, inverted-hull outlines, AND edge lines cleanly!
    topShell.visible = shellFade > 0.04;
    topShell.traverse((ch) => {
      if (ch.material) {
        ch.material.transparent = true;
        ch.material.opacity = shellFade;
        if (ch.isMesh) ch.material.depthWrite = shellFade > 0.55;
      }
    });
  }

  function setClick(pressAmount, pulsePhase, switchGlow = 0) {
    // Button depresses cleanly and tilts slightly forward
    const p = clamp01(pressAmount);
    leftBtnGroup.position.y = 0.32 - p * 0.065;
    leftBtnGroup.rotation.x = p * 0.09;
    leftBtn.material.color.setHex(p > 0.25 ? 0xD9F8FF : PAL.white);

    // Switch plunger snaps down
    plunger.position.y = 0.09 - p * 0.045;
    plungerMat.emissiveIntensity = clamp01(switchGlow) * 0.65;

    // Switch ring pulse
    swRingMat.opacity = clamp01(switchGlow) * (0.65 + 0.3 * Math.sin(pulsePhase * 10));
    const swS = 1 + 0.16 * Math.sin(pulsePhase * 8) * clamp01(switchGlow);
    swRing.scale.setScalar(swS);

    // Top click ripple on the desk click beat
    if (pulsePhase > 0 && pulsePhase < 1) {
      clickRingMat.opacity = (1 - pulsePhase) * 0.92;
      clickRing.scale.setScalar(1 + pulsePhase * 4.2);
      clickRing2Mat.opacity = Math.max(0, 1 - pulsePhase * 1.25) * 0.85;
      clickRing2.scale.setScalar(1 + pulsePhase * 2.8);
    } else {
      clickRingMat.opacity = 0;
      clickRing2Mat.opacity = 0;
    }

    // PCB cyan trace illumination
    signalGlowTube.material.opacity = clamp01(switchGlow) * 0.95;
  }

  // Cable anchor in mouse local space
  const cableStartLocal = new THREE.Vector3(0, 0.14, -0.84);
  const switchAnchorLocal = new THREE.Vector3(-0.24, 0.42, -0.40);
  const pcbAnchorLocal = new THREE.Vector3(0.18, 0.28, 0.28);

  return {
    root,
    parts,
    signalCurve,
    setExplode,
    setClick,
    cableStartLocal,
    switchAnchorLocal,
    pcbAnchorLocal,
  };
}

// ── Hero Flat-Vector Monitor with Dynamic Live UI CanvasTexture ─────────────
export function buildMonitor() {
  const root = new THREE.Group();

  // Stand base & column
  const standBase = makeMesh(roundBoxGeo(1.45, 0.10, 0.88, 0.18, 0.015, 5), PAL.slate, {
    castShadow: true, edgeThreshold: 26,
  });
  standBase.position.set(0, 0.05, 0);
  const standTrim = makeMesh(roundBoxGeo(1.18, 0.03, 0.62, 0.12, 0.005, 4), PAL.blue, { edgeThreshold: 30 });
  standTrim.position.set(0, 0.105, 0);
  const standNeck = makeMesh(roundBoxGeo(0.26, 0.72, 0.14, 0.05, 0.01, 4), PAL.slateMid, {
    castShadow: true, edgeThreshold: 24,
  });
  standNeck.position.set(0, 0.42, -0.18);
  root.add(standBase, standTrim, standNeck);

  // Monitor outer bezel
  const bezel = makeMesh(roundBoxGeo(3.25, 2.02, 0.18, 0.16, 0.025, 6), PAL.slate, {
    castShadow: true, edgeThreshold: 22,
  });
  bezel.position.set(0, 1.48, 0.02);
  addHull(bezel, 1.022, PAL.ink, 1);
  // Subtle blue bottom chin bar
  const chin = makeMesh(roundBoxGeo(3.05, 0.10, 0.20, 0.04, 0.006, 4), PAL.blue, { edgeThreshold: 30 });
  chin.position.set(0, 0.62, 0.025);
  root.add(bezel, chin);

  // Live 2D flat-vector CanvasTexture screen
  const scrCv = document.createElement('canvas');
  scrCv.width = 640; scrCv.height = 384;
  const sctx = scrCv.getContext('2d');
  const scrTex = new THREE.CanvasTexture(scrCv);
  scrTex.colorSpace = THREE.SRGBColorSpace;

  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.96, 1.72),
    new THREE.MeshBasicMaterial({ map: scrTex })
  );
  screenMesh.position.set(0, 1.53, 0.118);
  root.add(screenMesh);

  // Crisp subtle cyan screen-edge glow when updated
  const screenHaloMat = flatMat(PAL.cyan, { transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const screenHalo = new THREE.Mesh(new THREE.PlaneGeometry(3.16, 1.92), screenHaloMat);
  screenHalo.position.set(0, 1.53, 0.105);
  root.add(screenHalo);

  function drawScreen({ cursorProgress = 0, clicked = false, ripple = 0, idleTime = 0 } = {}) {
    const W = 640, H = 384;
    // Desktop wallpaper (bright HowThingsCompute flat-vector!)
    sctx.fillStyle = '#DCEEF7';
    sctx.fillRect(0, 0, W, H);

    // Subtle geometric flat-vector background shapes
    sctx.fillStyle = '#C8E4F3';
    sctx.beginPath(); sctx.arc(540, 80, 110, 0, Math.PI * 2); sctx.fill();
    sctx.fillStyle = '#E8F4FA';
    sctx.beginPath(); sctx.arc(90, 320, 130, 0, Math.PI * 2); sctx.fill();

    // Top OS taskbar
    sctx.fillStyle = '#1E3550';
    sctx.fillRect(0, 0, W, 38);
    for (let i = 0; i < 3; i++) {
      sctx.fillStyle = ['#E04F5F', '#FFD43B', '#5BAE6A'][i];
      sctx.beginPath(); sctx.arc(24 + i * 24, 19, 7, 0, Math.PI * 2); sctx.fill();
    }
    sctx.fillStyle = '#FFFFFF';
    sctx.font = '900 18px Inter, sans-serif';
    sctx.textAlign = 'right'; sctx.textBaseline = 'middle';
    sctx.fillText('HowThingsCompute OS', W - 20, 20);

    // Center App Window
    const wx = 104, wy = 68, ww = 432, wh = 264;
    sctx.fillStyle = '#1A1A1E';
    sctx.beginPath(); sctx.roundRect(wx + 8, wy + 8, ww, wh, 22); sctx.fill();
    sctx.fillStyle = '#FFFFFF';
    sctx.beginPath(); sctx.roundRect(wx, wy, ww, wh, 22); sctx.fill();
    sctx.strokeStyle = '#1A1A1E'; sctx.lineWidth = 7; sctx.stroke();

    // Window header bar
    sctx.fillStyle = '#263B52';
    sctx.beginPath(); sctx.roundRect(wx, wy, ww, 44, [22, 22, 0, 0]); sctx.fill();
    sctx.fillStyle = '#FFD43B';
    sctx.font = '900 20px Inter, sans-serif';
    sctx.textAlign = 'left';
    sctx.fillText(clicked ? 'EVENT: CLICK ✓' : 'APP WINDOW', wx + 22, wy + 23);

    // Expanding ripple rings centered on button when clicked
    const bx = W / 2, by = wy + 158;
    if (ripple > 0 && ripple < 1) {
      sctx.save();
      sctx.strokeStyle = `rgba(79, 209, 232, ${(1 - ripple) * 0.95})`;
      sctx.lineWidth = 10 * (1 - ripple * 0.5);
      sctx.beginPath(); sctx.arc(bx, by, 54 + ripple * 135, 0, Math.PI * 2); sctx.stroke();
      sctx.strokeStyle = `rgba(255, 212, 59, ${(1 - ripple) * 0.9})`;
      sctx.lineWidth = 7 * (1 - ripple * 0.5);
      sctx.beginPath(); sctx.arc(bx, by, 38 + ripple * 96, 0, Math.PI * 2); sctx.stroke();
      sctx.restore();
    }

    // Hero Interactive Button
    const pressScale = ripple > 0 && ripple < 0.25 ? 0.91 : (clicked ? easeOutBack(Math.min(1, ripple * 2.5), 1.4) * 0.04 + 1.0 : 1.0);
    sctx.save();
    sctx.translate(bx, by);
    sctx.scale(pressScale, pressScale);
    // Crisp flat offset shadow
    sctx.fillStyle = '#1A1A1E';
    sctx.beginPath(); sctx.roundRect(-124, -40 + 7, 248, 80, 40); sctx.fill();
    // Button fill
    sctx.fillStyle = clicked ? '#5BAE6A' : '#3A7BD5';
    sctx.beginPath(); sctx.roundRect(-124, -40, 248, 80, 40); sctx.fill();
    sctx.strokeStyle = '#1A1A1E'; sctx.lineWidth = 7; sctx.stroke();
    // Text
    sctx.fillStyle = '#FFFFFF';
    sctx.font = '900 32px Inter, sans-serif';
    sctx.textAlign = 'center'; sctx.textBaseline = 'middle';
    sctx.fillText(clicked ? 'DONE! ✓' : 'CLICK ME', 0, 2);
    sctx.restore();

    // Small status indicator dots below window
    sctx.fillStyle = clicked ? '#5BAE6A' : '#8C9BAA';
    sctx.beginPath(); sctx.arc(bx - 16, wy + 234, 6, 0, Math.PI * 2); sctx.fill();
    sctx.fillStyle = clicked ? '#4FD1E8' : '#D2D8E0';
    sctx.beginPath(); sctx.arc(bx + 16, wy + 234, 6, 0, Math.PI * 2); sctx.fill();

    // Crisp Flat-Vector Cursor Arrow
    const cx = lerp(175, bx + 28, easeInOutCubic(cursorProgress));
    const cy = lerp(128, by + 16, easeInOutCubic(cursorProgress));
    const bob = clicked ? 0 : Math.sin(idleTime * 2.8) * 3;
    sctx.save();
    sctx.translate(cx, cy + bob);
    const cScale = ripple > 0 && ripple < 0.22 ? 0.85 : 1.05;
    sctx.scale(cScale, cScale);
    sctx.beginPath();
    sctx.moveTo(0, 0);
    sctx.lineTo(0, 56);
    sctx.lineTo(15, 42);
    sctx.lineTo(27, 65);
    sctx.lineTo(38, 59);
    sctx.lineTo(26, 36);
    sctx.lineTo(44, 34);
    sctx.closePath();
    sctx.fillStyle = '#FFFFFF'; sctx.fill();
    sctx.strokeStyle = '#1A1A1E'; sctx.lineWidth = 6; sctx.lineJoin = 'round'; sctx.stroke();
    sctx.restore();

    scrTex.needsUpdate = true;
    screenHaloMat.opacity = clicked ? 0.45 * (1 - Math.min(1, ripple * 0.7)) : 0;
  }

  // Initialize first frame
  drawScreen({ cursorProgress: 0, clicked: false, ripple: 0, idleTime: 0 });

  return {
    root,
    drawScreen,
    screenAnchorLocal: new THREE.Vector3(0, 1.53, 0.14),
    cablePortLocal: new THREE.Vector3(0, 0.65, -0.18),
  };
}
