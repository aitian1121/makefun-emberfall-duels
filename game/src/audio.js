// WebAudio-synthesized sound: no audio files, everything is oscillators.
let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo, delay) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + (delay || 0);
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain || 0.12, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain, delay) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + (delay || 0);
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain || 0.1, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  unlock() { ensureCtx(); },
  draw() { tone(520, 0.09, "triangle", 0.06, 760); },
  play() { tone(330, 0.14, "triangle", 0.12, 520); noiseBurst(0.08, 0.04); },
  summon() { tone(196, 0.22, "sawtooth", 0.05, 392); tone(392, 0.18, "triangle", 0.1, 587, 0.05); },
  attack() { noiseBurst(0.16, 0.16); tone(140, 0.18, "square", 0.07, 70); },
  hit() { tone(220, 0.12, "square", 0.09, 110); },
  shieldPop() { tone(880, 0.16, "sine", 0.12, 1320); },
  heal() { tone(523, 0.16, "sine", 0.09); tone(659, 0.16, "sine", 0.09, null, 0.09); tone(784, 0.22, "sine", 0.09, null, 0.18); },
  spell() { tone(740, 0.24, "sine", 0.1, 1480); noiseBurst(0.2, 0.05); },
  death() { tone(320, 0.3, "sawtooth", 0.06, 60); },
  turn() { tone(440, 0.1, "triangle", 0.08); tone(660, 0.14, "triangle", 0.08, null, 0.08); },
  error() { tone(160, 0.14, "square", 0.07, 130); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, "triangle", 0.12, null, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.36, "triangle", 0.11, null, i * 0.15)); },
};

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
