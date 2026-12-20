// Soft click sounds, built in code (no audio files).
// Route 1: Web Audio (instant). Route 2: <audio> with a data: URI (fallback).
// The first tap "unlocks" audio, which phones require, and switches iOS to
// "playback" mode so the sound is heard even if the silent switch is on.


const SR = 22050;
let enabled = true;
try { enabled = localStorage.getItem('pabili_sfx') !== 'off'; } catch { /* ignore */ }

const NOTES = {
  tap: [[480, 0]],
  add: [[523.25, 0], [659.25, 0.08]],
  remove: [[440, 0], [349.23, 0.08]],
  ok: [[523.25, 0], [659.25, 0.11], [783.99, 0.22]],
};

function soften(d, a) {
  let y = 0;
  for (let i = 0; i < d.length; i++) { y += a * (d[i] - y); d[i] = y; }
}

function meow() {
  const n = Math.floor(SR * 0.7);
  const d = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    // pitch rises then falls, like a soft "mew"
    const f = 430 + 330 * Math.sin(Math.PI * Math.min(1, t / 0.5)) * (t < 0.5 ? 1 : 0.6) + (t > 0.5 ? -60 * (t - 0.5) : 0);
    ph += (2 * Math.PI * f) / SR;
    const env = Math.min(1, t / 0.05) * Math.exp(-Math.max(0, t - 0.12) * 5.5);
    d[i] = env * (Math.sin(ph) + 0.35 * Math.sin(2 * ph) + 0.12 * Math.sin(3 * ph));
  }
  soften(d, 0.22);
  for (let i = 0; i < n; i++) d[i] *= 0.5;
  return d;
}

function synth(kind) {
  if (kind === 'meow') return meow();
  const notes = NOTES[kind];
  const n = Math.floor(SR * (notes[notes.length - 1][1] + 0.35));
  const d = new Float32Array(n);
  for (const [f, t0] of notes) {
    const s = Math.floor(t0 * SR);
    for (let i = s; i < n; i++) {
      const t = (i - s) / SR;
      const env = Math.min(1, t / 0.014) * Math.exp(-t * 13);
      d[i] += env * Math.sin(2 * Math.PI * f * t);
    }
  }
  soften(d, 0.3);
  for (let i = 0; i < n; i++) d[i] *= 0.38;
  return d;
}

function wavDataUri(d) {
  const n = d.length;
  const b = new Uint8Array(44 + n * 2);
  const v = new DataView(b.buffer);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true);
  let s = '';
  for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
  return 'data:audio/wav;base64,' + btoa(s);
}

const samples = {};
const uris = {};
const buffers = {};
let ctx = null;
let unlocked = false;

export function prepareSfx() {
  ([...Object.keys(NOTES), 'meow'] ).forEach((k) => { if (!samples[k]) samples[k] = synth(k); });
}

function unlock() {
  if (unlocked) { if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); return; }
  try {
    const nav = navigator ;
    if (nav.audioSession) nav.audioSession.type = 'playback';
  } catch { /* ignore */ }
  try {
    const AC = window.AudioContext || (window ).webkitAudioContext;
    if (AC) {
      ctx = new AC();
      ctx.resume().catch(() => {});
      prepareSfx();
      (Object.keys(samples) ).forEach((k) => {
        const s = samples[k];
        const buf = ctx.createBuffer(1, s.length, SR);
        buf.copyToChannel(s, 0);
        buffers[k] = buf;
      });
      const silent = ctx.createBuffer(1, 1, SR);
      const src = ctx.createBufferSource();
      src.buffer = silent; src.connect(ctx.destination); src.start(0);
    }
  } catch { ctx = null; }
  unlocked = true;
}

export function sfxEnabled() { return enabled; }
export function setSfxEnabled(v) {
  enabled = v;
  try { localStorage.setItem('pabili_sfx', v ? 'on' : 'off'); } catch { /* ignore */ }
}

export function playSfx(kind) {
  if (!enabled) return;
  unlock();
  if (ctx && buffers[kind] && ctx.state !== 'closed') {
    try {
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      const src = ctx.createBufferSource();
      src.buffer = buffers[kind];
      const g = ctx.createGain();
      g.gain.value = 1;
      if (kind === 'meow') src.playbackRate.value = 0.92 + Math.random() * 0.25;
      src.connect(g).connect(ctx.destination);
      src.start(0);
      return;
    } catch { /* fall through to <audio> */ }
  }
  prepareSfx();
  if (!uris[kind]) uris[kind] = wavDataUri(samples[kind]);
  const a = new Audio(uris[kind]);
  a.volume = 1;
  a.play().catch(() => {});
}

/** Pick a sound from what the control says (aria-label or text). */
export function kindFor(el) {
  const t = ((el.getAttribute('aria-label') || '') + ' ' + (el.textContent || '')).toLowerCase().trim();
  if (/\bcats?\b|😺|😼|😿|😸|😻/.test(t)) return 'meow';
  if (/export|apply|import|save|ready|copy|print/.test(t)) return 'ok';
  if (/remove|delete|decrease|reset|minus|clear|trash/.test(t) || t === '−' || t === '-') return 'remove';
  if (/add|increase|plus|\+/.test(t)) return 'add';
  return 'tap';
}
