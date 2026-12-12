// Synthesised sound for Hollowmere Apiary — no audio files, no network.
// A soft hive hum under everything, and small wooden/amber notes for actions.
// Browsers only allow audio after a gesture, so the context wakes on first input.

let ctx = null;
let master = null;
let humNodes = null;
let muted = false;

export function setMuted(value) {
  muted = Boolean(value);
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() {
  return muted;
}

function ensure() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.18, gain = 0.16, slide = 0, delay = 0 } = {}) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise({ dur = 0.2, gain = 0.08, delay = 0, freq = 900 } = {}) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, Math.max(1, ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export function startHum() {
  const ac = ensure();
  if (!ac || humNodes) return;
  const gain = ac.createGain();
  gain.gain.value = 0.016;
  const oscA = ac.createOscillator();
  const oscB = ac.createOscillator();
  oscA.type = 'sawtooth';
  oscB.type = 'sawtooth';
  oscA.frequency.value = 98;
  oscB.frequency.value = 147.5;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const lfo = ac.createOscillator();
  const lfoGain = ac.createGain();
  lfo.frequency.value = 0.35;
  lfoGain.gain.value = 90;
  lfo.connect(lfoGain).connect(filter.frequency);
  oscA.connect(filter);
  oscB.connect(filter);
  filter.connect(gain).connect(master);
  oscA.start();
  oscB.start();
  lfo.start();
  humNodes = { gain, oscA, oscB, lfo };
}

export const sfx = {
  click() { tone(660, { type: 'triangle', dur: 0.07, gain: 0.08 }); },
  draw() { noise({ dur: 0.12, gain: 0.05, freq: 1800 }); },
  play() { tone(523, { type: 'triangle', dur: 0.14, gain: 0.12 }); tone(784, { type: 'triangle', dur: 0.16, gain: 0.09, delay: 0.05 }); },
  sting() { tone(1180, { type: 'sawtooth', dur: 0.12, gain: 0.07, slide: -700 }); noise({ dur: 0.08, gain: 0.06, freq: 2600 }); },
  block() { tone(220, { type: 'sine', dur: 0.2, gain: 0.14 }); tone(330, { type: 'sine', dur: 0.18, gain: 0.08, delay: 0.04 }); },
  hurt() { tone(160, { type: 'sawtooth', dur: 0.22, gain: 0.1, slide: -60 }); },
  venom() { tone(392, { type: 'sine', dur: 0.25, gain: 0.1, slide: -140 }); },
  coin() { tone(1318, { type: 'triangle', dur: 0.1, gain: 0.1 }); tone(1760, { type: 'triangle', dur: 0.16, gain: 0.09, delay: 0.07 }); },
  reward() { [523, 659, 784, 1046].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.22, gain: 0.1, delay: i * 0.09 })); },
  death() { tone(196, { type: 'triangle', dur: 0.7, gain: 0.14, slide: -90 }); },
  win() { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.34, gain: 0.11, delay: i * 0.13 })); },
  turn() { tone(440, { type: 'triangle', dur: 0.1, gain: 0.07 }); },
};
