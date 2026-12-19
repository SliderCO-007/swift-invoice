import fs from 'node:fs';
import path from 'node:path';

const SAMPLE_RATE = 44100;
const OUT_DIR = path.resolve(process.cwd(), 'public', 'sfx');

fs.mkdirSync(OUT_DIR, { recursive: true });

function writeWav(filename, samples) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  fs.writeFileSync(path.join(OUT_DIR, filename), buffer);
}

function generateSamples(durationSec, fn) {
  const length = Math.floor(SAMPLE_RATE * durationSec);
  const out = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    out[i] = fn(t, durationSec, i);
  }
  return out;
}

// 1. Crisp modern UI tap (short soft woody/glass click)
const tap = generateSamples(0.11, (t) => {
  const env = Math.exp(-t * 58);
  const f1 = 980 * Math.exp(-t * 14);
  const f2 = 2150 * Math.exp(-t * 24);
  const click = Math.sin(2 * Math.PI * f1 * t) * 0.55 + Math.sin(2 * Math.PI * f2 * t) * 0.25;
  return click * env * 0.65;
});

// 2. Soft UI pop (for sheet / icon bounce)
const pop = generateSamples(0.16, (t) => {
  const env = Math.sin(Math.min(1, t / 0.015) * (Math.PI / 2)) * Math.exp(-t * 28);
  const freq = 340 + 420 * (1 - Math.exp(-t * 32));
  return (Math.sin(2 * Math.PI * freq * t) * 0.6 + Math.sin(2 * Math.PI * freq * 2 * t) * 0.15) * env * 0.55;
});

// 3. Smooth air whoosh (filtered noise sweep for scene/sheet transitions)
let lp1 = 0;
let lp2 = 0;
let seed = 1337;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646 * 2 - 1;
}
const whoosh = generateSamples(0.38, (t, dur) => {
  const p = t / dur;
  const env = Math.sin(Math.PI * p) ** 1.6;
  const cutoff = 0.04 + 0.16 * Math.sin(Math.PI * p);
  const n = rand();
  lp1 += cutoff * (n - lp1);
  lp2 += cutoff * (lp1 - lp2);
  const shimmer = Math.sin(2 * Math.PI * (220 + 260 * p) * t) * 0.08;
  return (lp2 * 1.4 + shimmer) * env * 0.45;
});

// 4. Clean 2-note ascending success chime (C6 -> G6 warm bell)
const chime = generateSamples(0.65, (t) => {
  let s = 0;
  // Note 1: E5 (659.25 Hz)
  if (t >= 0) {
    const e1 = Math.min(1, t / 0.01) * Math.exp(-t * 7.5);
    s += (Math.sin(2 * Math.PI * 659.25 * t) * 0.5 + Math.sin(2 * Math.PI * 1318.5 * t) * 0.15) * e1;
  }
  // Note 2: B5 (987.77 Hz)
  if (t >= 0.09) {
    const dt = t - 0.09;
    const e2 = Math.min(1, dt / 0.01) * Math.exp(-dt * 6.5);
    s += (Math.sin(2 * Math.PI * 987.77 * dt) * 0.55 + Math.sin(2 * Math.PI * 1975.53 * dt) * 0.14) * e2;
  }
  return s * 0.45;
});

// 5. Warm 3-note celebratory chord for intro/outro (C5 - E5 - G5 - C6 arpeggio)
const outro = generateSamples(1.1, (t) => {
  const notes = [
    { freq: 523.25, start: 0.0, decay: 3.4, amp: 0.35 },
    { freq: 659.25, start: 0.08, decay: 3.2, amp: 0.32 },
    { freq: 783.99, start: 0.16, decay: 3.0, amp: 0.32 },
    { freq: 1046.5, start: 0.24, decay: 2.6, amp: 0.28 },
  ];
  let s = 0;
  for (const n of notes) {
    if (t >= n.start) {
      const dt = t - n.start;
      const env = Math.min(1, dt / 0.015) * Math.exp(-dt * n.decay);
      s += (Math.sin(2 * Math.PI * n.freq * dt) + 0.18 * Math.sin(2 * Math.PI * n.freq * 2 * dt)) * env * n.amp;
    }
  }
  return s * 0.5;
});

writeWav('tap.wav', tap);
writeWav('pop.wav', pop);
writeWav('whoosh.wav', whoosh);
writeWav('chime.wav', chime);
writeWav('outro.wav', outro);

console.log('Generated 5 UI sound effects in public/sfx/');
