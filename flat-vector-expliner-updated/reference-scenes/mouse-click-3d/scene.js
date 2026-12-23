// Main 3D Flat-Vector Scene Orchestrator for "What Happens Inside Your PC When You Click a Mouse?"
// Continuous single-take spatial journey: Desktop -> Exploded Mouse -> USB Cable -> PC Tower ->
// Motherboard -> Exploded CPU Die -> GPU -> Live Monitor Click -> Full Exploded Diorama -> Brand Reveal.
import * as THREE from '../../vendor/three.module.js';
import {
  PAL, toonMat, flatMat, makePulseNode, clamp01, lerp, smoothstep, easeInOutCubic, easeOutCubic,
} from './utils.js';
import { CameraDirector } from './cameraRig.js';
import { buildDesk, buildMouse, buildMonitor } from './deskProps.js';
import { buildPCTower } from './pcInternals.js';

export function createMouseClickScene(width, height) {
  const glCanvas = document.createElement('canvas');
  glCanvas.width = width;
  glCanvas.height = height;

  const renderer = new THREE.WebGLRenderer({
    canvas: glCanvas,
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(width, height, false);
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping; // Crisp exact flat-vector brand colors!
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const bgColor = new THREE.Color(PAL.bg);
  scene.background = bgColor;

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.08, 60);

  // Clean bright flat-vector explainer lighting
  const hemi = new THREE.HemisphereLight(0xFFFFFF, 0xDCE8F2, 1.45);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xFFFDF8, 1.35);
  key.position.set(5.5, 9.0, 6.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 25;
  key.shadow.camera.left = -6;
  key.shadow.camera.right = 6;
  key.shadow.camera.top = 6;
  key.shadow.camera.bottom = -6;
  key.shadow.bias = -0.001;
  scene.add(key);

  const rim = new THREE.DirectionalLight(0xC9ECFF, 0.55);
  rim.position.set(-5.0, 3.0, -4.0);
  scene.add(rim);

  // Subtle blueprint grid backdrop (fades in smoothly during inside-mouse/PC beats!)
  const gridGroup = new THREE.Group();
  const gridBack = new THREE.GridHelper(26, 26, 0x4FD1E8, 0x7ABED6);
  gridBack.rotation.x = Math.PI / 2;
  gridBack.position.set(0, 1.8, -5.0);
  gridBack.material.transparent = true;
  gridBack.material.opacity = 0;
  const gridFloor = new THREE.GridHelper(26, 26, 0x4FD1E8, 0x7ABED6);
  gridFloor.position.set(0, -0.50, 0);
  gridFloor.material.transparent = true;
  gridFloor.material.opacity = 0;
  gridGroup.add(gridBack, gridFloor);
  scene.add(gridGroup);

  // ── Assemble the continuous 3D desktop world (9:16 vertical-friendly spacing!) ──
  const desk = buildDesk();
  scene.add(desk);

  const monitor = buildMonitor();
  monitor.root.position.set(0.58, 0, -0.78);
  monitor.root.scale.setScalar(0.86);
  monitor.root.rotation.y = -0.04;
  scene.add(monitor.root);

  const pc = buildPCTower();
  pc.root.position.set(-2.05, 0, -0.35);
  pc.root.scale.setScalar(0.88);
  pc.root.rotation.y = 0.42;
  scene.add(pc.root);

  const mouse = buildMouse();
  mouse.root.position.set(1.38, 0.032, 1.25);
  mouse.root.scale.setScalar(0.92);
  mouse.root.rotation.y = -0.26;
  scene.add(mouse.root);

  // Update world matrices once so cable curves connect cleanly!
  scene.updateMatrixWorld(true);

  const usbStart = mouse.cableStartLocal.clone().applyMatrix4(mouse.root.matrixWorld);
  const usbEnd = pc.usbPortLocal.clone().applyMatrix4(pc.root.matrixWorld);
  // Route USB cable prominently across the desk IN FRONT of the monitor stand (zero occlusion!)
  const usbCurve = new THREE.CatmullRomCurve3([
    usbStart,
    new THREE.Vector3(usbStart.x - 0.18, 0.10, usbStart.z - 0.35),
    new THREE.Vector3(0.35, 0.09, 0.56),
    new THREE.Vector3(-0.62, 0.11, 0.88),
    new THREE.Vector3(usbEnd.x + 0.52, 0.30, usbEnd.z + 0.35),
    usbEnd,
  ]);
  const usbOuterMat = toonMat(PAL.blue, { transparent: true, opacity: 1 });
  const usbOuter = new THREE.Mesh(new THREE.TubeGeometry(usbCurve, 64, 0.068, 10, false), usbOuterMat);
  scene.add(usbOuter);

  const usbCoreMat = flatMat(PAL.cyan, { transparent: true, opacity: 0.0, depthWrite: false });
  const usbCore = new THREE.Mesh(new THREE.TubeGeometry(usbCurve, 64, 0.034, 8, false), usbCoreMat);
  scene.add(usbCore);

  // GPU -> Monitor Display Cable
  const gpuOut = pc.gpuOutLocal.clone().applyMatrix4(pc.root.matrixWorld);
  const monIn = monitor.cablePortLocal.clone().applyMatrix4(monitor.root.matrixWorld);
  const dispCurve = new THREE.CatmullRomCurve3([
    gpuOut,
    new THREE.Vector3(gpuOut.x - 0.1, gpuOut.y - 0.25, gpuOut.z - 0.58),
    new THREE.Vector3(-1.2, 0.24, -1.78),
    new THREE.Vector3(monIn.x - 0.35, 0.36, monIn.z - 0.52),
    monIn,
  ]);
  const dispOuter = new THREE.Mesh(new THREE.TubeGeometry(dispCurve, 44, 0.052, 8, false), toonMat(PAL.slate));
  const dispCoreMat = flatMat(PAL.yellow, { transparent: true, opacity: 0.0, depthWrite: false });
  const dispCore = new THREE.Mesh(new THREE.TubeGeometry(dispCurve, 44, 0.028, 8, false), dispCoreMat);
  scene.add(dispOuter, dispCore);

  // Hero Traveling Pulse Packets along USB & Display cables
  const usbPackets = [];
  for (let i = 0; i < 6; i++) {
    const p = makePulseNode(0.088, i % 2 === 0 ? PAL.cyan : PAL.yellow);
    p.visible = false;
    scene.add(p);
    usbPackets.push(p);
  }
  const dispPackets = [];
  for (let i = 0; i < 4; i++) {
    const p = makePulseNode(0.075, i % 2 === 0 ? PAL.yellow : PAL.cyan);
    p.visible = false;
    scene.add(p);
    dispPackets.push(p);
  }

  // Hero Single Pulse Orb traveling inside mouse PCB & inside motherboard traces!
  const heroOrb = makePulseNode(0.095, PAL.cyan);
  heroOrb.visible = false;
  scene.add(heroOrb);

  // Save rest positions for Shot 7 diorama spread
  const baseDeskPos = desk.position.clone();
  const baseMonPos = monitor.root.position.clone();
  const basePcPos = pc.root.position.clone();
  const baseMousePos = mouse.root.position.clone();

  // Reusable vectors for 3D -> 2D label projection
  const _proj = new THREE.Vector3();
  const _wpos = new THREE.Vector3();

  function projectObj(obj, offset = [0, 0, 0]) {
    obj.getWorldPosition(_wpos);
    _wpos.x += offset[0]; _wpos.y += offset[1]; _wpos.z += offset[2];
    _proj.copy(_wpos).project(camera);
    return {
      x: (_proj.x * 0.5 + 0.5) * width,
      y: (-_proj.y * 0.5 + 0.5) * height,
      z: _proj.z,
      visible: _proj.z < 1 && _proj.z > -1,
    };
  }

  function buildWaypoints(beats) {
    // 9:16-calibrated continuous single-take camera (generous framing above y=1400 captions!).
    const { s2, s3, s4, s5, s6, s7a, s7c, dur } = beats;
    const mid = (a, b) => (a + b) * 0.5;
    return [
      // SHOT 1 — Whole desktop (PC + Monitor + Mouse + Cable!) -> smooth push toward the Mouse
      { time: 0.0,            pos: [0.05, 3.65, 11.40], lookAt: [-0.15, 0.90, -0.05], fov: 44, mode: 'settle' },
      { time: s2 - 0.15,      pos: [1.95, 2.55, 5.15],  lookAt: [1.22, 0.35, 1.05],   fov: 42, mode: 'transit' },

      // SHOT 2 — High 3/4 orbital sweep over exploded mouse (ALL layers + yellow switch unobstructed!)
      { time: s2 + 1.25,      pos: [2.85, 2.45, 3.85],  lookAt: [1.32, 0.45, 1.15],   fov: 42, mode: 'macro' },
      { time: s3 - 0.10,      pos: [0.35, 2.25, 4.15],  lookAt: [1.18, 0.42, 0.85],   fov: 42, mode: 'settle' },

      // SHOT 3 — Glide cleanly in FRONT of monitor along visible glowing USB cable into open PC!
      { time: mid(s3, s4),    pos: [0.25, 1.95, 4.95],  lookAt: [-0.25, 0.25, 0.72],  fov: 43, mode: 'transit' },
      { time: s4 - 0.15,      pos: [0.95, 1.75, 3.15],  lookAt: [-1.85, 1.22, -0.15], fov: 44, mode: 'transit' },

      // SHOT 4 — Full exploded motherboard framed cleanly inside open PC above captions!
      { time: s4 + 1.35,      pos: [1.45, 1.62, 2.55],  lookAt: [-1.85, 1.04, -0.25], fov: 48, mode: 'macro' },
      { time: s5 - 0.10,      pos: [0.95, 1.62, 1.85],  lookAt: [-1.92, 1.24, -0.22], fov: 44, mode: 'settle' },

      // SHOT 5 — Clean open +X front-right orbit around exploded CPU silicon die & logic blocks!
      { time: s5 + 1.45,      pos: [0.58, 1.88, 1.38],  lookAt: [-1.86, 1.44, -0.28], fov: 42, mode: 'macro' },
      { time: s5 + 3.05,      pos: [0.98, 1.56, 2.15],  lookAt: [-1.82, 1.00, -0.18], fov: 45, mode: 'transit' },

      // SHOT 6 — Exit PC smoothly to full Monitor view (entire bezel + UI + ripple + cursor above captions!)
      { time: s6 + 0.20,      pos: [0.58, 1.52, 5.45],  lookAt: [0.58, 1.15, -0.78],  fov: 44, mode: 'transit' },
      { time: s7a - 0.10,     pos: [0.58, 1.46, 4.95],  lookAt: [0.58, 1.18, -0.78],  fov: 43, mode: 'macro' },

      // SHOT 7 — Full exploded desktop diorama -> smooth reassembly -> crisp HowThingsCompute end card
      { time: s7a + 0.75,     pos: [-0.05, 3.85, 12.10], lookAt: [-0.15, 0.95, -0.05], fov: 45, mode: 'transit' },
      { time: s7c + 0.15,     pos: [-0.05, 3.55, 11.45], lookAt: [-0.15, 0.92, -0.05], fov: 44, mode: 'settle' },
      { time: dur,            pos: [-0.05, 3.45, 11.80], lookAt: [-0.15, 0.88, -0.05], fov: 44, mode: 'settle' },
    ];
  }

  let director = null;
  let beats = null;

  function configure(b) {
    beats = b;
    director = new CameraDirector(buildWaypoints(b), { breathing: 0.48, tension: 0.40 });
  }

  const cCream = new THREE.Color(PAL.bg);
  const cSky = new THREE.Color(PAL.skyBlue);
  const cBlueprint = new THREE.Color(PAL.xrayBlue);

  function renderAt(t) {
    if (!director || !beats) return { labels: [] };
    const { clickAt, s2, s3, s4, s5, s6, screenClickAt, s7a, s7b, s7c } = beats;

    // 1. Update continuous single-take camera
    director.update(camera, t);

    // 2. Smooth studio backdrop transitions (Cream -> Bright Sky -> Medium Blueprint -> Cream!)
    const mouseEnv = smoothstep(s2 - 0.3, s2 + 0.4, t) * (1 - smoothstep(s3 + 0.1, s3 + 1.0, t));
    const insidePcEnv = smoothstep(s3 + 0.9, s4 + 0.2, t) * (1 - smoothstep(s6 - 0.5, s6 + 0.25, t));
    bgColor.copy(cCream).lerp(cSky, mouseEnv * 0.85).lerp(cBlueprint, insidePcEnv * 0.82);

    // Grid visibility follows blueprint/exploded beats subtly
    const gridAlpha = Math.max(mouseEnv * 0.22, insidePcEnv * 0.32);
    gridBack.material.opacity = gridAlpha;
    gridFloor.material.opacity = gridAlpha * 0.75;
    gridBack.visible = gridAlpha > 0.01;
    gridFloor.visible = gridAlpha > 0.01;

    // 3. Shot 1 Click + Shot 2 Exploded Mouse
    const clickPress = smoothstep(clickAt - 0.08, clickAt + 0.04, t) * (1 - smoothstep(clickAt + 0.16, clickAt + 0.36, t));
    const clickPulse = t >= clickAt && t < clickAt + 1.05 ? (t - clickAt) / 1.05 : 0;
    const s2Explode = smoothstep(s2 - 0.1, s2 + 0.75, t) * (1 - smoothstep(s3 + 0.1, s3 + 0.85, t));
    const s7Diorama = smoothstep(s7a - 0.18, s7a + 0.45, t) * (1 - smoothstep(s7b + 0.1, s7b + 1.05, t));
    const mouseExplodeAmt = Math.max(s2Explode, s7Diorama * 0.85);
    // Fade top shell gently when exploded so switch & PCB stay crystal clear
    const topShellFade = s2Explode > 0.12 ? lerp(1.0, 0.14, smoothstep(0.12, 0.55, s2Explode)) : 1.0;

    mouse.setExplode(mouseExplodeAmt, topShellFade);
    const switchGlow = smoothstep(clickAt, clickAt + 0.2, t) * (1 - smoothstep(s3 + 0.8, s3 + 1.8, t));
    mouse.setClick(clickPress + 0.45 * (Math.sin(t * 14) > 0.6 && s2Explode > 0.5 && t > s2 + 1.2 && t < s2 + 2.4 ? 1 : 0), clickPulse, switchGlow);

    // 4. Diorama Spread & Reassembly in Shot 7
    desk.position.set(baseDeskPos.x, baseDeskPos.y - s7Diorama * 0.25, baseDeskPos.z);
    monitor.root.position.set(baseMonPos.x + s7Diorama * 0.16, baseMonPos.y + s7Diorama * 0.36, baseMonPos.z - s7Diorama * 0.25);
    pc.root.position.set(basePcPos.x - s7Diorama * 0.28, basePcPos.y + s7Diorama * 0.14, basePcPos.z + s7Diorama * 0.12);
    mouse.root.position.set(baseMousePos.x + s7Diorama * 0.22, baseMousePos.y + s7Diorama * 0.28, baseMousePos.z + s7Diorama * 0.22);
    pc.setDioramaShift(s7Diorama * 0.58);

    // 5. USB Cable X-Ray & Signal Packets
    const cableReveal = smoothstep(s3 - 0.15, s3 + 0.45, t) * (1 - smoothstep(s4 + 0.3, s4 + 1.0, t));
    usbOuterMat.opacity = lerp(1.0, 0.28, cableReveal);
    usbOuterMat.depthWrite = usbOuterMat.opacity > 0.5;
    usbCoreMat.opacity = Math.max(cableReveal * 0.9, s7Diorama * 0.65);

    const usbFlowActive = smoothstep(s2 + 1.4, s3, t) * (1 - smoothstep(s4 + 1.2, s4 + 2.0, t));
    usbPackets.forEach((pkt, i) => {
      const active = usbFlowActive > 0.05 || s7Diorama > 0.15;
      pkt.visible = active;
      if (!active) return;
      const u = ((t * 0.68) + i / usbPackets.length) % 1;
      usbCurve.getPointAt(u, pkt.position);
      pkt.lookAt(camera.position);
      const sc = 0.85 + 0.35 * Math.sin(u * Math.PI);
      pkt.scale.setScalar(sc * Math.max(usbFlowActive, s7Diorama));
    });

    // Display Cable Packets (GPU -> Monitor!)
    const dispFlowActive = smoothstep(s5 + 2.8, s6 + 0.1, t) * (1 - smoothstep(s6 + 1.6, s7a, t));
    dispCoreMat.opacity = Math.max(dispFlowActive * 0.95, s7Diorama * 0.55);
    dispPackets.forEach((pkt, i) => {
      const active = dispFlowActive > 0.05 || s7Diorama > 0.15;
      pkt.visible = active;
      if (!active) return;
      const u = ((t * 0.92) + i / dispPackets.length) % 1;
      dispCurve.getPointAt(u, pkt.position);
      pkt.lookAt(camera.position);
      pkt.scale.setScalar(0.95 * Math.max(dispFlowActive, s7Diorama));
    });

    // 6. PC Side Panel, Front Cutaway, Motherboard & CPU Exploded Choreography
    const panelOpen = Math.max(
      smoothstep(s3 + 1.0, s4 + 0.1, t) * (1 - smoothstep(s6 - 0.15, s6 + 0.75, t)),
      s7Diorama * 0.92
    );
    pc.setPanelOpen(panelOpen);
    // Ghost the front bezel cleanly during inside-PC beats (Shot 4–5) so full motherboard reads unobstructed!
    const frontFade = 1 - smoothstep(s3 + 1.65, s4 + 0.15, t) * (1 - smoothstep(s5 + 3.4, s6 + 0.15, t));
    pc.setFrontCutaway(lerp(0.0, 1.0, frontFade));

    const moboExplode = Math.max(
      smoothstep(s4 + 0.35, s4 + 1.45, t) * (1 - smoothstep(s5 + 3.6, s6 + 0.25, t)),
      s7Diorama * 0.68
    );
    pc.setMoboExplode(moboExplode);

    const cpuExplode = Math.max(
      smoothstep(s5 - 0.1, s5 + 0.95, t) * (1 - smoothstep(s5 + 3.4, s6 + 0.2, t)),
      s7Diorama * 0.72
    );
    pc.setCpuExplode(cpuExplode);

    const usbHL = smoothstep(s4 - 0.1, s4 + 0.45, t) * (1 - smoothstep(s5 + 0.5, s5 + 1.2, t));
    const cpuHL = smoothstep(s4 + 1.4, s5 + 0.2, t) * (1 - smoothstep(s5 + 3.5, s6 + 0.2, t));
    const ramHL = smoothstep(s4 + 1.8, s5 + 0.6, t) * (1 - smoothstep(s5 + 2.8, s5 + 3.6, t));
    const gpuHL = smoothstep(s5 + 2.4, s5 + 3.2, t) * (1 - smoothstep(s6 + 0.9, s6 + 1.5, t));
    const blockWave = t > s5 && t < s5 + 3.4 ? ((t - s5) * 0.72) % 1.0 : -1;
    pc.setHighlights({ usb: usbHL, cpu: cpuHL, ram: ramHL, gpu: gpuHL, blockWave, t });

    // Hero Traveling Pulse Orb inside Mouse PCB (Shot 2) & Motherboard Traces (Shot 4)
    heroOrb.visible = false;
    if (t > s2 + 1.8 && t < s3 + 0.2) {
      const u = clamp01((t - (s2 + 1.8)) / Math.max(0.4, (s3 + 0.2) - (s2 + 1.8)));
      mouse.signalCurve.getPointAt(u, _wpos);
      _wpos.y += mouseExplodeAmt * 0.22;
      _wpos.applyMatrix4(mouse.root.matrixWorld);
      heroOrb.position.copy(_wpos);
      heroOrb.lookAt(camera.position);
      heroOrb.scale.setScalar(0.85 + 0.25 * Math.sin(t * 14));
      heroOrb.visible = true;
    } else if (t > s4 + 0.2 && t < s5 + 0.4) {
      const segU = clamp01((t - (s4 + 0.2)) / Math.max(0.5, (s5 + 0.4) - (s4 + 0.2)));
      let curve;
      let lu;
      if (segU < 0.35) { curve = pc.traceCurves.usbToCtrl; lu = segU / 0.35; }
      else { curve = pc.traceCurves.ctrlToCpu; lu = (segU - 0.35) / 0.65; }
      curve.getPointAt(clamp01(lu), _wpos);
      _wpos.applyMatrix4(pc.mobo.matrixWorld);
      heroOrb.position.copy(_wpos);
      heroOrb.lookAt(camera.position);
      heroOrb.scale.setScalar(1.05 + 0.22 * Math.sin(t * 16));
      heroOrb.visible = true;
    } else if (t > s5 + 2.6 && t < s6 - 0.05) {
      const lu = clamp01((t - (s5 + 2.6)) / Math.max(0.4, (s6 - 0.05) - (s5 + 2.6)));
      pc.traceCurves.cpuToGpu.getPointAt(lu, _wpos);
      _wpos.applyMatrix4(pc.mobo.matrixWorld);
      heroOrb.position.copy(_wpos);
      heroOrb.lookAt(camera.position);
      heroOrb.scale.setScalar(1.1);
      heroOrb.visible = true;
    }

    // 7. Live Monitor Screen UI Update (cursor glides & clicks!)
    const cursorMove = smoothstep(s6 - 0.35, screenClickAt - 0.05, t);
    const screenClicked = t >= screenClickAt;
    const screenRipple = screenClicked ? clamp01((t - screenClickAt) / 0.95) : 0;
    monitor.drawScreen({ cursorProgress: cursorMove, clicked: screenClicked, ripple: screenRipple, idleTime: t });

    // 8. Render WebGL frame
    scene.updateMatrixWorld(true);
    renderer.render(scene, camera);

    // 9. Collect projected 2D floating pill labels matching caption typography
    const labels = [];
    const addLabel = (text, obj, offset, alpha, bg = '#FFFFFF', fg = '#1A1A1E', border = '#1A1A1E', size = 34) => {
      if (alpha <= 0.02) return;
      const p = projectObj(obj, offset);
      if (!p.visible) return;
      labels.push({ text, x: p.x, y: p.y, alpha, bg, fg, border, size });
    };

    // Shot 2 labels: SWITCH + PCB (cleanly separated above caption band!)
    const swAlpha = smoothstep(s2 + 0.45, s2 + 0.85, t) * (1 - smoothstep(s3 - 0.3, s3 + 0.05, t));
    addLabel('SWITCH', mouse.parts.switchGroup.obj, [-0.15, 0.38, -0.05], swAlpha, '#FFD43B', '#1A1A1E', '#1A1A1E', 36);
    addLabel('PCB', mouse.parts.pcb.obj, [0.42, 0.18, 0.56], swAlpha * 0.95, '#5BAE6A', '#FFFFFF', '#1A1A1E', 32);

    // Shot 3 label: USB
    const usbAlpha = smoothstep(s3 + 0.15, s3 + 0.50, t) * (1 - smoothstep(s4 - 0.3, s4 + 0.05, t));
    if (usbAlpha > 0.02) {
      usbCurve.getPointAt(0.45, _proj);
      _proj.y += 0.48;
      _proj.project(camera);
      if (_proj.z < 1 && _proj.z > -1) {
        labels.push({
          text: 'USB DATA',
          x: (_proj.x * 0.5 + 0.5) * width,
          y: (-_proj.y * 0.5 + 0.5) * height,
          alpha: usbAlpha,
          bg: '#4FD1E8', fg: '#1A1A1E', border: '#1A1A1E', size: 36,
        });
      }
    }

    // Shot 4 labels: USB CTRL, CPU, RAM, GPU (zero overlap!)
    const mbAlpha = smoothstep(s4 + 0.4, s4 + 0.9, t) * (1 - smoothstep(s5 - 0.25, s5 + 0.1, t));
    addLabel('USB CTRL', pc.usbCtrl, [-0.08, -0.44, -0.32], mbAlpha, '#4FD1E8', '#1A1A1E', '#1A1A1E', 32);
    addLabel('CPU', pc.cpuGroup, [0.16, 0.52, 0.0], mbAlpha, '#FFD43B', '#1A1A1E', '#1A1A1E', 36);
    addLabel('RAM', pc.ramGroup, [0.18, 0.58, 0.12], mbAlpha, '#5BAE6A', '#FFFFFF', '#1A1A1E', 32);
    addLabel('GPU', pc.gpuGroup, [0.36, -0.18, 0.44], mbAlpha, '#E04F5F', '#FFFFFF', '#1A1A1E', 32);

    // Shot 5 label: SILICON DIE / OS
    const cpuAlpha = smoothstep(s5 + 0.4, s5 + 0.85, t) * (1 - smoothstep(s5 + 3.2, s5 + 3.6, t));
    addLabel('SILICON DIE', pc.cpuGroup, [0.22, 0.54, 0.0], cpuAlpha, '#FFD43B', '#1A1A1E', '#1A1A1E', 34);
    addLabel('OS + APP', pc.cpuGroup, [0.22, -0.46, 0.0], cpuAlpha * 0.95, '#4FD1E8', '#1A1A1E', '#1A1A1E', 30);

    return {
      labels,
      showBrand: smoothstep(s7c - 0.08, s7c + 0.35, t),
    };
  }

  return {
    glCanvas,
    configure,
    renderAt,
  };
}
