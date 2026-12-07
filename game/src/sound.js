// sound.js — small sounds made with the Web Audio API, no audio files.
// A page turn, a key jingle, an unlock clunk, oil glugging, a crank ratchet,
// a pin coming free, a gull's squawk and the lamp catching. All of it is
// synthesized; nothing is downloaded.

let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

// One short tone.
function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

// A short burst of filtered noise (paper, clunk, glug, squawk).
function noise(dur, freq, gain, when = 0) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + when;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = freq || 1200;
  const g = c.createGain();
  g.gain.setValueAtTime(gain || 0.15, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f).connect(g).connect(c.destination);
  src.start(t0);
}

// A footstep: a soft low thud.
function step(when = 0) {
  noise(0.07, 300, 0.08, when);
}

// Named effects, one per puzzle moment.
export const sfx = {
  page() { noise(0.18, 2600, 0.12); noise(0.12, 1800, 0.08, 0.09); },
  key() { tone(1320, 0.07, 'triangle', 0.1); tone(1760, 0.09, 'triangle', 0.1, 0.06); },
  unlock() { tone(220, 0.1, 'square', 0.1); tone(180, 0.14, 'square', 0.12, 0.09); noise(0.1, 700, 0.14, 0.05); },
  oil() { tone(300, 0.16, 'sine', 0.1, 0, 170); tone(260, 0.16, 'sine', 0.08, 0.14, 150); },
  crank() { for (let i = 0; i < 5; i++) tone(150 + i * 30, 0.05, 'square', 0.07, i * 0.07); },
  pin() { tone(900, 0.06, 'triangle', 0.12, 0, 300); noise(0.12, 2400, 0.1, 0.05); },
  lens() { tone(520, 0.12, 'sine', 0.1); tone(780, 0.16, 'sine', 0.1, 0.1); },
  gull() { tone(1400, 0.12, 'sawtooth', 0.06, 0, 900); tone(1500, 0.1, 'sawtooth', 0.05, 0.1, 1100); },
  purr() { for (let i = 0; i < 6; i++) tone(90, 0.08, 'sine', 0.09, i * 0.11, 70); },
  stairs() { step(0); step(0.22); step(0.44); step(0.66); },
  ignite() {
    noise(0.5, 900, 0.16);
    tone(220, 0.5, 'sawtooth', 0.06, 0, 440);
    tone(440, 0.7, 'sine', 0.1, 0.15, 660);
    tone(660, 0.9, 'sine', 0.08, 0.3, 880);
  },
  click() { tone(900, 0.04, 'triangle', 0.05); },
};
