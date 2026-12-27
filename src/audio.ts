// All sounds are synthesised with the Web Audio API, so there are no audio files to download.
let ctx: AudioContext | null = null;
const KEY = 'seat-protocol.muted';
let muted = (() => {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
})();

export const isMuted = () => muted;
export function setMuted(m: boolean) {
  muted = m;
  try {
    localStorage.setItem(KEY, m ? '1' : '0');
  } catch {
    /* storage unavailable */
  }
}

/** Browsers only allow audio after a tap, so this runs on every pointerdown (cheap once unlocked). */
export function unlock() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx ??= new AC();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    /* no audio support */
  }
}

function tone(freq: number, dur: number, type: OscillatorType = 'square', delay = 0, vol = 0.12, slideTo?: number) {
  if (muted || !ctx) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.03);
}

export const sfx = {
  click: () => tone(880, 0.05, 'square', 0, 0.08),
  taken: () => tone(110, 0.15, 'sawtooth', 0, 0.12, 80),
  tick: (urgent: boolean) => tone(urgent ? 1320 : 990, 0.04, 'square', 0, urgent ? 0.12 : 0.07),
  // a bell "ding" and a rising arpeggio
  perfect: () => {
    tone(1568, 0.5, 'sine', 0, 0.12);
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.1 + i * 0.08, 0.16));
  },
  good: () => {
    tone(1175, 0.35, 'sine', 0, 0.1);
    tone(523, 0.12, 'triangle', 0.08, 0.15);
    tone(659, 0.2, 'triangle', 0.18, 0.15);
  },
  awkward: () => {
    tone(260, 0.25, 'sawtooth', 0, 0.1, 190);
    tone(200, 0.3, 'sawtooth', 0.22, 0.1, 140);
  },
  disaster: () => {
    tone(220, 0.3, 'sawtooth', 0, 0.14, 150);
    tone(185, 0.3, 'sawtooth', 0.3, 0.14, 120);
    tone(150, 0.55, 'sawtooth', 0.6, 0.14, 70);
  },
  timeUp: () => {
    tone(440, 0.15, 'square', 0, 0.12);
    tone(330, 0.15, 'square', 0.16, 0.12);
    tone(220, 0.4, 'square', 0.32, 0.12, 110);
  },
  gameOver: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'triangle', i * 0.22, 0.16)),
  newBest: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.14, 'square', i * 0.09, 0.1)),
};

export function playGrade(name: string) {
  if (name === 'PERFECT') sfx.perfect();
  else if (name === 'GOOD') sfx.good();
  else if (name === 'AWKWARD') sfx.awkward();
  else if (name === 'DISASTER') sfx.disaster();
  else sfx.timeUp();
}
