import { store } from "./dom.js";

const KEY = "invite-muted";
let muted = store.get(KEY) === "1";
let fx, noise;                 // page and pen sounds
let music, gain, pauseTimer;   // background loop
let started = false;

export const isMuted = () => muted;

export function setMuted(value) {
  muted = value;
  store.set(KEY, muted ? "1" : "0");
  muted ? fadeOut() : fadeIn();
}

/** Browsers only allow sound after a touch, click or key press. */
export function armSound() {
  const first = () => {
    if (started) return;
    started = true;
    removeEventListener("pointerdown", first, true);
    removeEventListener("keydown", first, true);
    if (!muted) fadeIn();
  };
  addEventListener("pointerdown", first, true);
  addEventListener("keydown", first, true);
  document.addEventListener("visibilitychange", () => {
    if (!music) return;
    if (document.hidden) music.suspend();
    else if (!muted) music.resume();
  });
}

async function fadeIn() {
  clearTimeout(pauseTimer);
  if (!music) {
    music = new AudioContext();
    gain = music.createGain();
    gain.gain.value = 0;
    gain.connect(music.destination);
    try {
      const res = await fetch("audio/music.mp3");
      const src = music.createBufferSource();
      src.buffer = await music.decodeAudioData(await res.arrayBuffer());
      src.loop = true;
      src.connect(gain);
      src.start();
    } catch { return; }
    if (muted) return;
  }
  if (!document.hidden) music.resume();
  ramp(0.5, 2.4);
}

function fadeOut() {
  if (!music) return;
  ramp(0, 0.6);
  pauseTimer = setTimeout(() => music.suspend(), 700);
}

function ramp(to, seconds) {
  const t = music.currentTime, g = gain.gain;
  g.cancelScheduledValues(t);
  g.setValueAtTime(g.value, t);
  g.linearRampToValueAtTime(to, t + seconds);
}

function burst(delay, from, to, level, length, q) {
  if (muted || !started) return;
  if (!fx) {
    fx = new AudioContext();
    noise = fx.createBuffer(1, fx.sampleRate, fx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  fx.resume();
  const t = fx.currentTime + delay;
  const src = fx.createBufferSource(), band = fx.createBiquadFilter(), g = fx.createGain();
  src.buffer = noise;
  band.type = "bandpass";
  band.Q.value = q;
  band.frequency.setValueAtTime(from, t);
  band.frequency.exponentialRampToValueAtTime(to, t + length);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(level, t + length * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  src.connect(band).connect(g).connect(fx.destination);
  src.start(t, Math.random() * 0.5, length + 0.02);
}

export function pageSound() {
  burst(0, 700, 2600, 0.14, 0.32, 0.9);
  burst(0.12, 1800, 4200, 0.05, 0.28, 0.9);
  burst(0.62, 500, 300, 0.07, 0.18, 0.9);
}

export function penSound() {
  const r = Math.random();
  burst(0, 1500 + 700 * r, 1100 + 400 * r, 0.009 + 0.005 * r, 0.12 + 0.08 * r, 0.7);
}
