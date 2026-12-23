// Flat-vector-in-3D PC Tower, Removable Side Panel, Motherboard (exploded!), USB Controller,
// CPU (exploded heat spreader + colorful silicon die + logic blocks + substrate!), RAM sticks, GPU, and cables.
import * as THREE from '../../vendor/three.module.js';
import {
  PAL, toonMat, flatMat, makeMesh, addEdges, addHull, roundBoxGeo,
  labelCanvasTex, clamp01, easeInOutCubic, lerp,
} from './utils.js';

export function buildPCTower() {
  const root = new THREE.Group();
  // Local coordinates: PC stands at y=0..2.75. Front faces +Z. Open side window faces +X!
  const W = 1.28, H = 2.72, D = 2.38;

  // Main outer chassis shell (hollowed look built from crisp flat-vector slabs so camera flies right inside!)
  const chassis = new THREE.Group();
  const base = makeMesh(roundBoxGeo(W, 0.14, D, 0.10, 0.012, 4), PAL.slate, { castShadow: true, edgeThreshold: 26 });
  base.position.set(0, 0.07, 0);
  const top = makeMesh(roundBoxGeo(W, 0.14, D, 0.10, 0.012, 4), PAL.slate, { castShadow: true, edgeThreshold: 26 });
  top.position.set(0, H - 0.07, 0);
  const backWall = makeMesh(roundBoxGeo(W, H, 0.12, 0.08, 0.01, 4), PAL.slateMid, { castShadow: true, edgeThreshold: 26 });
  backWall.position.set(0, H / 2, -D / 2 + 0.06);
  const leftWall = makeMesh(roundBoxGeo(0.12, H, D, 0.08, 0.01, 4), PAL.slateMid, { castShadow: true, edgeThreshold: 26 });
  leftWall.position.set(-W / 2 + 0.06, H / 2, 0);
  // Front bezel group (smoothly ghosts during inside-PC X-ray beats so motherboard is 100% unobstructed!)
  const frontAssembly = new THREE.Group();
  const frontWall = makeMesh(roundBoxGeo(W, H, 0.16, 0.10, 0.014, 4), PAL.slate, { castShadow: true, transparent: true, opacity: 1, edgeThreshold: 24 });
  frontWall.position.set(0, H / 2, D / 2 - 0.08);
  const frontStripe = makeMesh(roundBoxGeo(0.14, H - 0.34, 0.04, 0.05, 0.006, 3), PAL.blue, { transparent: true, opacity: 1, edgeThreshold: 30 });
  frontStripe.position.set(0.32, H / 2, D / 2 + 0.01);
  const powerLed = makeMesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 16), PAL.cyan, { flat: true, transparent: true, opacity: 1, edgeThreshold: 30 });
  powerLed.rotation.x = Math.PI / 2;
  powerLed.position.set(0.32, H - 0.34, D / 2 + 0.02);
  // Front ventilation slats (pure flat-vector detail!)
  for (let i = 0; i < 4; i++) {
    const slat = makeMesh(roundBoxGeo(0.46, 0.06, 0.04, 0.02, 0.005, 2), PAL.slateLight, { transparent: true, opacity: 1, edgeThreshold: 30 });
    slat.position.set(-0.18, 0.56 + i * 0.16, D / 2 + 0.01);
    frontAssembly.add(slat);
  }
  frontAssembly.add(frontWall, frontStripe, powerLed);
  frontAssembly.traverse((ch) => { if (ch.isLineSegments) ch.material.transparent = true; });
  chassis.add(frontAssembly);
  // Tiny rubber feet
  for (const fx of [-0.42, 0.42]) {
    for (const fz of [-0.88, 0.88]) {
      const foot = makeMesh(roundBoxGeo(0.22, 0.08, 0.22, 0.04, 0.006, 3), PAL.ink, { edges: false });
      foot.position.set(fx, -0.02, fz);
      chassis.add(foot);
    }
  }
  // Visible side-front USB input port housing (connects mouse cable cleanly in front of monitor!)
  const usbPort = makeMesh(roundBoxGeo(0.18, 0.22, 0.26, 0.03, 0.006, 3), PAL.blue, { edgeThreshold: 26 });
  usbPort.position.set(W / 2 - 0.04, 0.72, D / 2 - 0.38);
  const usbInner = makeMesh(new THREE.BoxGeometry(0.04, 0.10, 0.14), PAL.cyan, { flat: true, edges: false });
  usbInner.position.set(W / 2 + 0.04, 0.72, D / 2 - 0.38);

  chassis.add(base, top, backWall, leftWall, usbPort, usbInner);
  root.add(chassis);

  // Removable Right Side Panel (lifts cleanly up & fades away so it never hits the Monitor!)
  const sidePanel = new THREE.Group();
  const panelFrame = makeMesh(roundBoxGeo(0.08, H - 0.12, D - 0.12, 0.08, 0.012, 4), PAL.slateMid, {
    transparent: true, opacity: 1, edgeThreshold: 24, edgeOpacity: 1,
  });
  panelFrame.traverse((ch) => { if (ch.isLineSegments) ch.material.transparent = true; });
  panelFrame.position.set(W / 2 - 0.04, H / 2, 0);
  // Crisp cyan-tinted flat window inset (shows components subtly even when closed!)
  const windowGlass = new THREE.Mesh(
    roundBoxGeo(0.03, H - 0.54, D - 0.56, 0.10, 0.005, 4),
    flatMat(PAL.skyBlue, { transparent: true, opacity: 0.34, depthWrite: false })
  );
  windowGlass.position.set(W / 2 + 0.002, H / 2 + 0.04, 0);
  addEdges(windowGlass, { color: PAL.ink, threshold: 26, opacity: 0.8 });
  windowGlass.userData.baseOpacity = 0.34;
  sidePanel.add(panelFrame, windowGlass);
  root.add(sidePanel);

  // ── Motherboard Assembly (faces +X inside the tower!) ─────────────────────
  const mobo = new THREE.Group();
  // Mounted along X = -0.34 inside tower, facing +X
  mobo.position.set(-0.34, 1.38, -0.02);

  // Main Motherboard PCB (vertical plate in YZ plane)
  const moboBoard = makeMesh(roundBoxGeo(0.08, 2.08, 1.88, 0.08, 0.01, 4), PAL.moboBlue, {
    edgeThreshold: 24,
  });
  mobo.add(moboBoard);

  // Clean decorative geometric zone rectangles (like an infographic!)
  const zoneTrim1 = makeMesh(new THREE.BoxGeometry(0.012, 0.90, 0.92), PAL.moboLight, { edges: false });
  zoneTrim1.position.set(0.045, 0.34, -0.08);
  const zoneTrim2 = makeMesh(new THREE.BoxGeometry(0.012, 0.44, 0.72), PAL.moboLight, { edges: false });
  zoneTrim2.position.set(0.045, -0.56, 0.16);
  mobo.add(zoneTrim1, zoneTrim2);

  // Yellow screw standoffs at corners
  for (const sy of [-0.90, 0.90]) {
    for (const sz of [-0.80, 0.80]) {
      const screw = makeMesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 12), PAL.yellow, { edgeThreshold: 30 });
      screw.rotation.z = Math.PI / 2;
      screw.position.set(0.055, sy, sz);
      mobo.add(screw);
    }
  }

  // ── USB Port Input Block + USB Controller Chip ────────────────────────────
  const usbHeader = makeMesh(roundBoxGeo(0.16, 0.34, 0.24, 0.03, 0.006, 3), PAL.blue, { edgeThreshold: 26 });
  usbHeader.position.set(0.10, 0.10, -0.82);
  mobo.add(usbHeader);

  const usbCtrl = new THREE.Group();
  usbCtrl.position.set(0.11, -0.22, -0.50);
  const usbChipBody = makeMesh(roundBoxGeo(0.10, 0.38, 0.38, 0.03, 0.006, 3), PAL.slate, { edgeThreshold: 22 });
  const usbChipLbl = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.32),
    new THREE.MeshBasicMaterial({ map: labelCanvasTex('USB', { w: 192, h: 192, bg: '#1A1A1E', fg: '#FFD43B', border: '#4FD1E8', fontSize: 64, sub: 'CTRL' }) })
  );
  usbChipLbl.rotation.y = Math.PI / 2;
  usbChipLbl.position.set(0.054, 0, 0);
  const usbChipGlow = makeMesh(roundBoxGeo(0.03, 0.44, 0.44, 0.04, 0.005, 3), PAL.cyan, {
    flat: true, transparent: true, opacity: 0, edges: false, depthWrite: false,
  });
  usbChipGlow.position.set(0.02, 0, 0);
  usbCtrl.add(usbChipBody, usbChipLbl, usbChipGlow);
  mobo.add(usbCtrl);

  // ── Hero CPU Package (Exploded Stack: Substrate + Silicon Die + IHS Lid!) ─
  const cpuGroup = new THREE.Group();
  cpuGroup.position.set(0.12, 0.38, -0.02);

  // Socket frame fixed to motherboard
  const cpuSocket = makeMesh(roundBoxGeo(0.08, 0.72, 0.72, 0.04, 0.008, 3), PAL.grayDark, { edgeThreshold: 24 });
  cpuSocket.position.set(-0.02, 0, 0);
  cpuGroup.add(cpuSocket);

  // Layer 1: Green CPU Substrate with gold pin ring
  const cpuSubstrate = new THREE.Group();
  const subBoard = makeMesh(roundBoxGeo(0.07, 0.62, 0.62, 0.04, 0.008, 3), PAL.green, { edgeThreshold: 24 });
  cpuSubstrate.add(subBoard);
  for (let i = 0; i < 6; i++) {
    const off = -0.22 + i * 0.088;
    const pinT = makeMesh(new THREE.BoxGeometry(0.02, 0.035, 0.04), PAL.yellow, { edges: false });
    pinT.position.set(0.042, 0.28, off);
    const pinB = pinT.clone(); pinB.position.y = -0.28;
    const pinL = makeMesh(new THREE.BoxGeometry(0.02, 0.04, 0.035), PAL.yellow, { edges: false });
    pinL.position.set(0.042, off, -0.28);
    const pinR = pinL.clone(); pinR.position.z = 0.28;
    cpuSubstrate.add(pinT, pinB, pinL, pinR);
  }
  cpuGroup.add(cpuSubstrate);

  // Layer 2: Exposed Silicon Die with Colorful Flat-Vector Logic Blocks!
  const cpuDie = new THREE.Group();
  const dieBase = makeMesh(roundBoxGeo(0.06, 0.44, 0.44, 0.03, 0.005, 3), PAL.slate, { edgeThreshold: 24 });
  cpuDie.add(dieBase);

  const logicSpecs = [
    // [y, z, h, w, color]
    [0.10, -0.10, 0.16, 0.16, PAL.cyan],    // Input / Interrupt Handler
    [0.10,  0.10, 0.16, 0.16, PAL.yellow],  // OS Scheduler / Core 0
    [-0.10, -0.10, 0.16, 0.16, PAL.greenLight], // L1 Cache
    [-0.10,  0.10, 0.16, 0.16, PAL.red],    // Display / App Dispatch
    [0.0,   0.0,   0.10, 0.10, PAL.blue],   // Control Hub
  ];
  const logicBlocks = logicSpecs.map(([ly, lz, lh, lw, col]) => {
    const mat = toonMat(col, { emissive: col, emissiveIntensity: 0.1 });
    const blk = new THREE.Mesh(roundBoxGeo(0.055, lh, lw, 0.02, 0.004, 3), mat);
    addEdges(blk, { threshold: 26, color: PAL.ink });
    blk.position.set(0.04, ly, lz);
    cpuDie.add(blk);
    return { mesh: blk, mat, baseColor: col };
  });
  cpuGroup.add(cpuDie);

  // Layer 3: Heat Spreader Lid (IHS) sits cleanly over die when assembled, lifts up-left in Shot 5!
  const cpuIhs = new THREE.Group();
  cpuIhs.position.set(0.09, 0, 0);
  const ihsPlate = makeMesh(roundBoxGeo(0.08, 0.56, 0.56, 0.06, 0.012, 4), PAL.gray, {
    transparent: true, opacity: 1, edgeThreshold: 24,
  });
  ihsPlate.traverse((ch) => { if (ch.isLineSegments) ch.material.transparent = true; });
  const ihsLbl = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.24),
    new THREE.MeshBasicMaterial({
      map: labelCanvasTex('CPU', { w: 256, h: 144, bg: '#263B52', fg: '#FFFFFF', border: '#4FD1E8', fontSize: 80 }),
      transparent: true, opacity: 1,
    })
  );
  ihsLbl.rotation.y = Math.PI / 2;
  ihsLbl.position.set(0.048, 0, 0);
  cpuIhs.add(ihsPlate, ihsLbl);
  cpuGroup.add(cpuIhs);
  mobo.add(cpuGroup);

  // ── RAM Sticks (2 vivid flat-vector sticks to the right of CPU!) ──────────
  const ramGroup = new THREE.Group();
  ramGroup.position.set(0.16, 0.36, 0.56);
  const ramSticks = [];
  for (let s = 0; s < 2; s++) {
    const stick = new THREE.Group();
    stick.position.set(0, 0, s * 0.19);
    const rBody = makeMesh(roundBoxGeo(0.24, 0.86, 0.08, 0.025, 0.006, 3), PAL.greenLight, { edgeThreshold: 24 });
    stick.add(rBody);
    for (let c = 0; c < 4; c++) {
      const chip = makeMesh(new THREE.BoxGeometry(0.14, 0.14, 0.095), PAL.slate, { edges: false });
      chip.position.set(0.02, -0.28 + c * 0.19, 0);
      stick.add(chip);
    }
    const rTop = makeMesh(roundBoxGeo(0.06, 0.80, 0.09, 0.02, 0.004, 2), PAL.yellow, { edges: false });
    rTop.position.set(0.125, 0, 0);
    stick.add(rTop);
    ramGroup.add(stick);
    ramSticks.push(stick);
  }
  const ramGlow = makeMesh(roundBoxGeo(0.04, 0.94, 0.36, 0.03, 0.004, 2), PAL.yellow, {
    flat: true, transparent: true, opacity: 0, edges: false, depthWrite: false,
  });
  ramGlow.position.set(-0.08, 0, 0.095);
  ramGroup.add(ramGlow);
  mobo.add(ramGroup);

  // ── Coral-Red Flat-Vector GPU Card (below CPU!) ───────────────────────────
  const gpuGroup = new THREE.Group();
  gpuGroup.position.set(0.32, -0.58, 0.10);
  const gpuBody = makeMesh(roundBoxGeo(0.56, 0.24, 1.38, 0.045, 0.008, 4), PAL.red, { edgeThreshold: 24 });
  const gpuTrim = makeMesh(roundBoxGeo(0.58, 0.06, 1.24, 0.02, 0.005, 3), PAL.slate, { edgeThreshold: 26 });
  gpuTrim.position.set(0, 0.09, 0);
  gpuGroup.add(gpuBody, gpuTrim);
  const gpuFans = [];
  for (const fz of [-0.34, 0.34]) {
    const fRing = makeMesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 20), PAL.yellow, { edgeThreshold: 28 });
    fRing.position.set(0.02, -0.115, fz);
    const fHub = makeMesh(new THREE.CylinderGeometry(0.07, 0.07, 0.055, 14), PAL.slate, { edgeThreshold: 28 });
    fHub.position.set(0.02, -0.12, fz);
    gpuGroup.add(fRing, fHub);
    gpuFans.push(fRing);
  }
  const gpuLbl = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.18),
    new THREE.MeshBasicMaterial({ map: labelCanvasTex('GPU', { w: 256, h: 80, bg: '#1A1A1E', fg: '#FFD43B', fontSize: 54 }) })
  );
  gpuLbl.rotation.y = Math.PI / 2;
  gpuLbl.position.set(0.286, 0, 0);
  gpuGroup.add(gpuLbl);
  mobo.add(gpuGroup);

  // ── Internal Motherboard Signal Bus Traces (CatmullRom tubes!) ────────────
  const traceCurves = {
    usbToCtrl: new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.08, 0.10, -0.80),
      new THREE.Vector3(0.08, 0.02, -0.62),
      new THREE.Vector3(0.08, -0.22, -0.50),
    ]),
    ctrlToCpu: new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.08, -0.22, -0.34),
      new THREE.Vector3(0.08, -0.18, -0.10),
      new THREE.Vector3(0.08, 0.24, -0.02),
    ]),
    cpuToRam: new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.08, 0.38, 0.20),
      new THREE.Vector3(0.08, 0.38, 0.56),
    ]),
    cpuToGpu: new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.08, 0.14, 0.02),
      new THREE.Vector3(0.08, -0.22, 0.10),
      new THREE.Vector3(0.08, -0.54, 0.10),
    ]),
  };
  const traceTubes = {};
  Object.entries(traceCurves).forEach(([name, curve]) => {
    const baseTube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.024, 8, false),
      flatMat(0x2F78B5, { transparent: true, opacity: 0.9 })
    );
    const glowTube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.032, 8, false),
      flatMat(PAL.cyan, { transparent: true, opacity: 0.0, depthWrite: false })
    );
    mobo.add(baseTube, glowTube);
    traceTubes[name] = glowTube;
  });

  root.add(mobo);

  // Store rest positions for smooth exploded choreography
  const baseMoboPos = mobo.position.clone();
  const baseCpuPos = cpuGroup.position.clone();
  const baseUsbCtrlPos = usbCtrl.position.clone();
  const baseRamPos = ramGroup.position.clone();
  const baseGpuPos = gpuGroup.position.clone();
  const basePanelPos = sidePanel.position.clone();

  function setPanelOpen(openAmount, panelOpacity = null) {
    const e = easeInOutCubic(clamp01(openAmount));
    // Slide cleanly upward & slightly forward-outward, fading away rapidly so it NEVER hits the monitor!
    sidePanel.position.set(
      basePanelPos.x + e * 0.52,
      basePanelPos.y + e * 1.55,
      basePanelPos.z - e * 0.45
    );
    const fade = panelOpacity != null ? panelOpacity : clamp01(1 - e * 1.45);
    sidePanel.visible = fade > 0.03;
    sidePanel.traverse((ch) => {
      if (ch.material) {
        ch.material.transparent = true;
        ch.material.opacity = fade * (ch.userData.baseOpacity ?? 1);
        if (ch.isMesh) ch.material.depthWrite = fade > 0.45;
      }
    });
  }

  function setMoboExplode(amount) {
    const e = easeInOutCubic(clamp01(amount));
    usbCtrl.position.set(baseUsbCtrlPos.x + e * 0.26, baseUsbCtrlPos.y - e * 0.05, baseUsbCtrlPos.z - e * 0.06);
    cpuGroup.position.set(baseCpuPos.x + e * 0.18, baseCpuPos.y + e * 0.06, baseCpuPos.z);
    ramGroup.position.set(baseRamPos.x + e * 0.28, baseRamPos.y + e * 0.05, baseRamPos.z + e * 0.08);
    gpuGroup.position.set(baseGpuPos.x + e * 0.26, baseGpuPos.y - e * 0.10, baseGpuPos.z + e * 0.04);
  }

  function setCpuExplode(amount) {
    const e = easeInOutCubic(clamp01(amount));
    cpuSubstrate.position.set(0.05 * e, 0, 0);
    cpuDie.position.set(0.22 * e, 0, 0);
    // Lift lid upward & slightly back-left so it clears the camera completely!
    cpuIhs.position.set(0.09 + 0.28 * e, 0.72 * e, -0.45 * e);
    const lidFade = lerp(1, 0.18, clamp01((amount - 0.12) * 1.5));
    cpuIhs.visible = lidFade > 0.05;
    cpuIhs.traverse((ch) => {
      if (ch.material) {
        ch.material.transparent = true;
        ch.material.opacity = lidFade;
        if (ch.isMesh) ch.material.depthWrite = lidFade > 0.45;
      }
    });
  }

  function setHighlights({ usb = 0, cpu = 0, ram = 0, gpu = 0, blockWave = -1, t = 0 } = {}) {
    usbChipGlow.material.opacity = clamp01(usb) * (0.55 + 0.25 * Math.sin(t * 9));
    traceTubes.usbToCtrl.material.opacity = clamp01(usb) * 0.95;
    traceTubes.ctrlToCpu.material.opacity = clamp01(Math.max(usb * 0.6, cpu)) * 0.95;
    traceTubes.cpuToRam.material.opacity = clamp01(ram) * 0.95;
    traceTubes.cpuToGpu.material.opacity = clamp01(gpu) * 0.95;
    ramGlow.material.opacity = clamp01(ram) * 0.55;

    logicBlocks.forEach((blk, idx) => {
      if (blockWave >= 0) {
        const dist = Math.abs(blockWave * logicBlocks.length - idx);
        const lit = clamp01(1.3 - dist * 0.75);
        blk.mat.emissiveIntensity = 0.08 + lit * 0.85;
        blk.mesh.scale.setScalar(1 + lit * 0.14);
      } else {
        blk.mat.emissiveIntensity = 0.08 + clamp01(cpu) * 0.25;
        blk.mesh.scale.setScalar(1);
      }
    });
    gpuFans.forEach((f) => { f.rotation.y = t * 2.2; });
  }

  function setFrontCutaway(alpha) {
    const a = clamp01(alpha);
    frontAssembly.visible = a > 0.03;
    frontAssembly.traverse((ch) => {
      if (ch.material) {
        ch.material.transparent = true;
        ch.material.opacity = a;
        if (ch.isMesh) ch.material.depthWrite = a > 0.5;
      }
    });
  }

  function setDioramaShift(amount) {
    // Gently pull motherboard slightly forward/right during Shot 7 diorama without hitting Monitor!
    const e = easeInOutCubic(clamp01(amount));
    mobo.position.set(baseMoboPos.x + e * 0.45, baseMoboPos.y + e * 0.22, baseMoboPos.z + e * 0.48);
  }

  return {
    root,
    mobo,
    cpuGroup,
    usbCtrl,
    ramGroup,
    gpuGroup,
    traceCurves,
    setPanelOpen,
    setFrontCutaway,
    setMoboExplode,
    setCpuExplode,
    setHighlights,
    setDioramaShift,
    usbPortLocal: new THREE.Vector3(W / 2 - 0.06, 0.72, D / 2 - 0.38),
    gpuOutLocal: new THREE.Vector3(-0.18, 0.80, -D / 2 - 0.08),
  };
}
