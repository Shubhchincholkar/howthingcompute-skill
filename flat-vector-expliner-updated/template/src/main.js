// Boot: fonts -> script (aspect 9:16 or 16:9, mode 2D or HYBRID_3D_EXPLODED_VIEW) -> timing -> captions -> shots.
// 100% backward compatible with existing 2D flat-vector shots.js files!
// window.OP API: ready, bootError, size(), duration(), mode(), draw(t), frame(t, q), cues(), shots(), captions().
import { W, H, IS_WIDE, setSize, setCtx, ctx, clamp, eo, eio } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { buildShots } from './shots.js';

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });

let MODE = '2D';
let CONTINUOUS = false;
let SCENE_3D = null;

function applyShot3DConfig(sh, lt, d, t) {
  const s3d = sh.scene3D || SCENE_3D;
  if (!s3d) return false;

  // Support either a custom render callback ({ render(lt, d, t, ctx) }) OR a Hybrid3DEngine instance
  if (typeof s3d.render === 'function' && !s3d.renderer) {
    s3d.render(lt, d, t, ctx);
    return true;
  }

  const prog = d > 0 ? clamp(lt / d) : 0;
  // Optional declarative explodedView / assemblyAnimation / componentHighlight / cameraMode hooks
  if (s3d.objects && sh.components) {
    for (const [name, cfg] of Object.entries(sh.components)) {
      const obj = s3d.objects.get(name);
      if (!obj || typeof obj.setExplode !== 'function') continue;
      if (cfg.explode !== undefined) obj.setExplode(typeof cfg.explode === 'function' ? cfg.explode(lt, d, t) : cfg.explode);
      if (cfg.spin !== undefined && typeof obj.setSpin === 'function') obj.setSpin(typeof cfg.spin === 'function' ? cfg.spin(lt, d, t) : cfg.spin);
      if (cfg.highlight && typeof obj.highlight === 'function') {
        for (const [partId, val] of Object.entries(cfg.highlight)) {
          obj.highlight(partId, typeof val === 'function' ? val(lt, d, t) : val, { time: t });
        }
      }
    }
  } else if (sh.explodedView && typeof sh.explodedView === 'function') {
    sh.explodedView(lt, d, t, s3d);
  }
  if (sh.assemblyAnimation && typeof sh.assemblyAnimation === 'function') {
    sh.assemblyAnimation(lt, d, t, s3d);
  }
  if (sh.componentHighlight && typeof sh.componentHighlight === 'function') {
    sh.componentHighlight(lt, d, t, s3d);
  }

  let camInfo = { dof: sh.depthOfField ?? 0 };
  if (s3d.cameraRig && s3d.camera) {
    if (Array.isArray(sh.cameraPath) && sh.cameraPath.length) {
      s3d.cameraRig.setPath(sh.cameraPath);
    }
    camInfo = s3d.cameraRig.update(s3d.camera, t) || camInfo;
  }
  if (typeof s3d.renderTo === 'function') {
    const labels = typeof sh.labels === 'function' ? sh.labels(lt, d, t, s3d) : (sh.labels || []);
    const brandAlpha = typeof sh.brandAlpha === 'function' ? sh.brandAlpha(lt, d, t) : (sh.brandAlpha || 0);
    s3d.renderTo(ctx, t, {
      labels,
      brandAlpha,
      dof: sh.depthOfField ?? camInfo.dof ?? 0,
      showOpeningTag: sh.showOpeningTag ?? false,
      openingTagAlpha: sh.openingTagAlpha ?? 0,
    });
    return true;
  }
  return false;
}

function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.letterSpacing = '0px';
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);

  const S = OP._shots;
  let i = S.length - 1;
  while (i > 0 && S[i].at > t) i--;
  const sh = S[i];
  const end = i < S.length - 1 ? S[i + 1].at : T.dur;
  const d = end - sh.at;
  const lt = t - sh.at;

  const isContinuous = CONTINUOUS || sh.transitionMode === 'continuous' || sh.continuousJourney === true;
  const is3D = Boolean(sh.scene3D || (MODE === 'HYBRID_3D_EXPLODED_VIEW' && SCENE_3D));

  if (isContinuous && is3D) {
    // Seamless single-take 3D journey: no punch-in snap, no white flash!
    if (typeof sh.draw === 'function') sh.draw(lt, d, t);
    else applyShot3DConfig(sh, lt, d, t);
  } else if (isContinuous) {
    sh.draw(lt, d, t);
  } else {
    // Original 2D flat-vector punch-in + drift + crisp cut flash (100% preserved!)
    const punch = 1 + 0.13 * (1 - eo(clamp(lt / 0.32)));
    const drift = 1 + (sh.zoom ?? 0.06) * eio(clamp(lt / d));
    const [cx, cy] = sh.cam || [W / 2, IS_WIDE ? Math.round(H * 0.44) : 720];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(punch * drift, punch * drift);
    ctx.translate(-cx, -cy);
    if (is3D && !sh.draw) applyShot3DConfig(sh, lt, d, t);
    else sh.draw(lt, d, t);
    ctx.restore();
    if (i > 0 && lt < 0.12) {
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = 0.55 * (1 - lt / 0.12);
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }
  }

  ctx.globalAlpha = 1;
  ctx.letterSpacing = '0px';

  // Continuous 3D opens brightly on Frame 1; classic 2D preserves 0.25 s fade-in.
  const openFade = isContinuous ? 1 : clamp(t / 0.25);
  const fade = Math.min(openFade, clamp((T.dur - t) / 0.35));
  if (fade < 1) {
    ctx.fillStyle = '#000';
    ctx.globalAlpha = 1 - fade;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }

  // Exact original HowThingsCompute word-synced captions!
  drawCaption(t);
}

(async () => {
  try {
    await document.fonts.load('900 100px Inter');
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    const asp = String(script.aspect || '9:16').toLowerCase();
    if (asp === '16:9' || asp === 'horizontal' || asp === 'landscape') setSize(1920, 1080);
    else setSize(1080, 1920);
    cv.width = W; cv.height = H;

    MODE = String(script.mode || '2D').toUpperCase();
    CONTINUOUS = Boolean(script.continuousJourney);

    await loadTiming();
    buildCaptions(script);
    const built = buildShots({ mode: MODE, continuousJourney: CONTINUOUS, script, width: W, height: H });
    const shots = built.shots;
    const cues = built.cues || [];
    if (built.scene3D) SCENE_3D = built.scene3D;
    if (built.mode) MODE = String(built.mode).toUpperCase();
    if (built.continuousJourney !== undefined) CONTINUOUS = Boolean(built.continuousJourney);

    shots.sort((a, b) => a.at - b.at);
    OP._shots = shots;
    OP.script = script;
    OP.mode = () => MODE;
    OP.features = () => ({ mode: MODE, continuousJourney: CONTINUOUS, hasScene3D: Boolean(SCENE_3D) });
    OP.size = () => ({ w: W, h: H });
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => shots.map((s, i) => ({
      id: s.id,
      at: +s.at.toFixed(3),
      end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3),
      note: s.note || '',
      mode: s.scene3D ? '3D' : (MODE === 'HYBRID_3D_EXPLODED_VIEW' ? 'HYBRID' : '2D'),
    }));
    OP.captions = () => captionList().map((c) => ({
      s: +c.s.toFixed(3),
      e: +c.e.toFixed(3),
      text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' '),
    }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.ready = true;

    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) draw(+q.get('t'));
      else {
        const audio = new Audio('data/mix.wav'); let t0 = null;
        const btn = document.getElementById('play'); btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => {
          const t = t0 == null ? 0 : (now - t0) / 1000;
          draw(t0 == null ? 0 : t);
          if (t0 != null && t > T.dur) { t0 = null; btn.hidden = false; }
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
