// Shot metadata, continuous-camera beat anchors, and tactile SFX cues.
// Anchored strictly to Kokoro/Whisper narration timestamps via L(i) and Wd(word, line).
import { L, Wd, T } from './core/timing.js';

export function buildShots() {
  const CUES = [];
  const cue = (t, type, opts = {}) => CUES.push({ t: Math.max(0, +t.toFixed(3)), type, ...opts });

  // Safe word lookup helper (falls back gracefully to line start offset if Whisper hyphenates/variants)
  const wSafe = (word, line, fallback) => {
    try { return Wd(word, line); } catch { return fallback; }
  };

  const s1 = 0;
  const s2 = L(1);
  const s3 = L(2);
  const s4 = L(3);
  const s5 = L(4);
  const s6 = L(5);
  const s7a = L(6);
  const s7b = L(7);
  const s7c = L(8);

  const clickAt = wSafe('click', 0, s1 + 3.15);
  const switchAt = wSafe('switch', 1, s2 + 1.0);
  const screenClickAt = wSafe('updates', 5, s6 + 0.95);
  const reactsAt = wSafe('reacts', 5, s6 + 1.9);

  const beats = {
    dur: T.dur,
    s1, s2, s3, s4, s5, s6, s7a, s7b, s7c,
    clickAt,
    screenClickAt,
  };

  const shots = [
    { id: 'S01', at: s1,  note: 'Desktop setup, camera pushes toward mouse, click pulse emerges' },
    { id: 'S02', at: s2,  note: 'Exploded mouse layers, orbital move, yellow switch fires cyan PCB signal' },
    { id: 'S03', at: s3,  note: 'Signal travels through translucent USB cable into opening PC side panel' },
    { id: 'S04', at: s4,  note: 'Inside PC: exploded motherboard showing USB Ctrl, CPU, RAM, GPU' },
    { id: 'S05', at: s5,  note: 'Exploded CPU silicon die with colorful logic blocks illuminating' },
    { id: 'S06', at: s6,  note: 'Exit PC to live monitor: cursor glides and clicks button with ripple' },
    { id: 'S07', at: s7a, note: 'Exploded diorama -> smooth reassembly -> HowThingsCompute end card' },
  ];

  // Crisp tactile SFX cues (soft & rounded, never piercing)
  // Shot 1: opening push + unmistakable mouse click!
  cue(0.15, 'whoosh', { gain: 0.45, dur: 0.5 });
  cue(clickAt, 'tock', { gain: 0.95 });
  cue(clickAt + 0.03, 'pop', { gain: 0.55 });
  cue(clickAt + 0.08, 'sparkle', { gain: 0.35, dur: 0.45 });

  // Shot 2: mouse explodes smoothly + switch click + PCB pulse
  cue(s2 - 0.05, 'slide', { gain: 0.55, dur: 0.75 });
  cue(switchAt, 'tock', { gain: 0.85 });
  cue(switchAt + 0.08, 'pop', { gain: 0.50 });
  cue(wSafe('signal', 1, s2 + 3.4), 'zip', { gain: 0.48, dur: 0.4 });

  // Shot 3: USB cable glide & PC side panel slides open
  cue(s3, 'whoosh', { gain: 0.55, dur: 0.55 });
  cue(s3 + 1.1, 'slide', { gain: 0.60, dur: 0.8 });

  // Shot 4: USB Controller receives packet + motherboard explodes
  cue(s4, 'pop', { gain: 0.60 });
  cue(s4 + 0.45, 'slide', { gain: 0.48, dur: 0.75 });
  cue(wSafe('passes', 3, s4 + 2.1), 'zip', { gain: 0.42, dur: 0.4 });

  // Shot 5: CPU silicon die explodes + logic wave sparkle
  cue(s5, 'slide', { gain: 0.55, dur: 0.7 });
  cue(s5 + 0.9, 'sparkle', { gain: 0.48, dur: 1.0 });
  cue(s5 + 2.8, 'zip', { gain: 0.45, dur: 0.45 });

  // Shot 6: Exit PC + monitor button click & ripple
  cue(s6, 'whoosh', { gain: 0.55, dur: 0.45 });
  cue(screenClickAt, 'tock', { gain: 0.85 });
  cue(screenClickAt + 0.04, 'pop', { gain: 0.65 });
  cue(reactsAt, 'sparkle', { gain: 0.42, dur: 0.5 });

  // Shot 7: Diorama pop -> smooth reassembly -> brand reveal
  cue(s7a, 'slide', { gain: 0.55, dur: 0.65 });
  cue(s7b + 0.3, 'thud', { gain: 0.50 });
  cue(s7c, 'pop', { gain: 0.62 });
  cue(s7c + 0.15, 'sparkle', { gain: 0.45, dur: 0.7 });

  return { shots, cues: CUES, beats };
}
