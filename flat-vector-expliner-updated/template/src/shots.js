// Responsive starter shots: works identically in 9:16 (1080x1920) and 16:9 (1920x1080).
import { ctx, C, W, H, IS_WIDE, CX, CY, lerp, seg, eo, eob, fillAll } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  {
    const st = cut(0), hidAt = Wd('hidden', 0) - st;
    add({
      id: 'S01', at: st, cam: [CX(), CY()], zoom: 0.12, note: 'padlock over x-ray grid',
      draw(lt, d, t) {
        K.xray(t);
        const pop = eob(seg(lt, 0.05, 0.45));
        K.lockIcon(CX(), CY(), (IS_WIDE ? 1.35 : 1.5) * pop, 0);
        K.pill('ENCRYPTED', CX(), CY() + (IS_WIDE ? 235 : 270), 40, C.navy, C.cyan, eob(seg(lt, hidAt - 0.1, hidAt + 0.2)));
      },
    });
    cue(st, 'whoosh'); cue(st + hidAt, 'pop', { gain: 0.6 });
  }

  {
    const st = cut(1), keyAt = Wd('keys', 1) - st;
    add({
      id: 'S02', at: st, cam: [CX(), CY()], zoom: 0.1, note: 'two keys locking an encrypted packet',
      draw(lt) {
        fillAll(C.bg);
        const spread = IS_WIDE ? 380 : 315;
        K.keyIcon(CX() - spread, CY(), IS_WIDE ? 1.05 : 0.82, 0.2);
        K.envelope(CX(), CY(), IS_WIDE ? 1.15 : 0.95, 0, { lock: true });
        K.keyIcon(CX() + spread, CY(), IS_WIDE ? 1.05 : 0.82, -0.2);
        K.pill('LOCKED', CX(), CY() + (IS_WIDE ? 235 : 270), 42, C.yellow, C.ink, eob(seg(lt, keyAt - 0.1, keyAt + 0.2)));
      },
    });
    cue(st, 'whoosh'); cue(st + keyAt, 'pop', { gain: 0.65 });
  }

  return { shots: S, cues: CUES };
}
