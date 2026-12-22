"use client";

import type { DanceStyle } from "@/lib/three/SakthiAvatarGLB";

let microCtx: AudioContext | null = null;

function getMicroCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!microCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) microCtx = new Ctx();
  }
  if (microCtx && microCtx.state === "suspended") {
    microCtx.resume().catch(() => {});
  }
  return microCtx;
}

export function playMicroClick(freq = 640) {
  try {
    const ctx = getMicroCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.55, ctx.currentTime + 0.045);

    gain.gain.setValueAtTime(0.035, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.055);
  } catch {
    // Audio playback is optional
  }
}

export function playModeSwitchChime() {
  try {
    const ctx = getMicroCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [440, 554.37, 659.25].forEach((note, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(note, now + idx * 0.045);
      gain.gain.setValueAtTime(0.028, now + idx * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.045);
      osc.stop(ctx.currentTime + idx * 0.045 + 0.25);
    });
  } catch {
    // Ignore audio errors
  }
}

// ============================================================================
// REAL PCM WAV SYNTHESIZER (44.1 kHz Stereo Blob + HTMLAudioElement)
// Plays synchronously on user click — immune to WebAudio suspension & timer jitter
// ============================================================================

const SAMPLE_RATE = 44100;

function encodeStereoWav(left: Float32Array, right: Float32Array): string {
  const numSamples = left.length;
  const dataBytes = numSamples * 4;
  const buf = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buf);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 2, true); // Stereo
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataBytes, true);

  let pos = 44;
  for (let i = 0; i < numSamples; i++) {
    const l = Math.max(-0.98, Math.min(0.98, Math.tanh(left[i] * 0.95)));
    const r = Math.max(-0.98, Math.min(0.98, Math.tanh(right[i] * 0.95)));
    view.setInt16(pos, Math.round(l * 32767), true);
    view.setInt16(pos + 2, Math.round(r * 32767), true);
    pos += 4;
  }

  return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
}

function addSample(
  bufL: Float32Array,
  bufR: Float32Array,
  idx: number,
  val: number,
  pan = 0
) {
  const n = bufL.length;
  const i = idx % n;
  const gL = Math.cos(((pan + 1) * Math.PI) / 4);
  const gR = Math.sin(((pan + 1) * Math.PI) / 4);
  bufL[i] += val * gL;
  bufR[i] += val * gR;
}

function mixKick(bufL: Float32Array, bufR: Float32Array, startIdx: number, gain = 0.62) {
  const len = Math.floor(0.28 * SAMPLE_RATE);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 44 + 110 * Math.exp(-t * 36);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.exp(-t * 14) * (1 - Math.exp(-t * 420));
    const click = Math.exp(-t * 140) * Math.sin(2 * Math.PI * 190 * t) * 0.25;
    addSample(bufL, bufR, startIdx + i, (Math.sin(phase) * env + click) * gain, 0);
  }
}

function mixSnare(bufL: Float32Array, bufR: Float32Array, startIdx: number, gain = 0.36) {
  const len = Math.floor(0.18 * SAMPLE_RATE);
  let seed = 1337;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const noise = (seed / 0xffffffff) * 2 - 1;
    const body = Math.sin(2 * Math.PI * (185 - t * 420) * t) * Math.exp(-t * 28);
    const snap = noise * Math.exp(-t * 24) * 0.62;
    addSample(bufL, bufR, startIdx + i, (body * 0.65 + snap) * gain, 0.05);
  }
}

function mixHat(
  bufL: Float32Array,
  bufR: Float32Array,
  startIdx: number,
  gain = 0.14,
  pan = 0.22
) {
  const len = Math.floor(0.055 * SAMPLE_RATE);
  let seed = 7919;
  let prev = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const white = (seed / 0xffffffff) * 2 - 1;
    const hp = white - prev * 0.86;
    prev = white;
    const env = Math.exp(-t * 72);
    addSample(bufL, bufR, startIdx + i, hp * env * gain, pan);
  }
}

function mixBass(
  bufL: Float32Array,
  bufR: Float32Array,
  startIdx: number,
  freq: number,
  durSec: number,
  gain = 0.38
) {
  const len = Math.floor(durSec * SAMPLE_RATE);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const env = (1 - Math.exp(-t * 95)) * Math.exp(-t * 4.5);
    const fund = Math.sin(2 * Math.PI * freq * t);
    const harm = Math.sin(2 * Math.PI * freq * 2 * t) * 0.28;
    addSample(bufL, bufR, startIdx + i, (fund + harm) * env * gain, 0);
  }
}

function mixRhodesChord(
  bufL: Float32Array,
  bufR: Float32Array,
  startIdx: number,
  freqs: number[],
  durSec: number,
  gain = 0.28,
  strumSec = 0.012
) {
  freqs.forEach((f, voiceIdx) => {
    const offset = Math.floor(voiceIdx * strumSec * SAMPLE_RATE);
    const len = Math.floor(durSec * SAMPLE_RATE);
    const pan = -0.3 + (voiceIdx / Math.max(1, freqs.length - 1)) * 0.6;
    const amp = gain / Math.max(freqs.length, 1);
    for (let i = 0; i < len; i++) {
      const t = i / SAMPLE_RATE;
      const bell = Math.sin(2 * Math.PI * f * 3 * t) * Math.exp(-t * 16) * 0.24;
      const tine = Math.sin(2 * Math.PI * f * t) + Math.sin(2 * Math.PI * f * 2 * t) * 0.22;
      const env = (1 - Math.exp(-t * 120)) * Math.exp(-t * 3.1);
      addSample(bufL, bufR, startIdx + offset + i, (tine + bell) * env * amp, pan);
    }
  });
}

function mixLeadPluck(
  bufL: Float32Array,
  bufR: Float32Array,
  startIdx: number,
  freq: number,
  durSec: number,
  gain = 0.16,
  pan = -0.18
) {
  const len = Math.floor(durSec * SAMPLE_RATE);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const env = (1 - Math.exp(-t * 160)) * Math.exp(-t * 7.2);
    const w =
      Math.sin(2 * Math.PI * freq * t) * 0.72 +
      Math.sin(2 * Math.PI * freq * 2 * t) * Math.exp(-t * 11) * 0.28;
    addSample(bufL, bufR, startIdx + i, w * env * gain, pan);
  }
}

type GrooveSpec = {
  bpm: number;
  chords: number[][];
  bass: number[];
  melody: number[];
  pattern: ("K" | "S" | "H" | "KH" | "SH" | ".")[];
  acoustic?: boolean;
};

const DANCE_GROOVES: Record<DanceStyle, GrooveSpec> = {
  hiphop: {
    bpm: 94,
    chords: [
      [261.63, 311.13, 392.0, 466.16], // Cm7
      [233.08, 293.66, 349.23, 440.0], // Bbmaj7
      [207.65, 261.63, 311.13, 392.0], // Abmaj7
      [196.0, 233.08, 293.66, 349.23], // Gm7
    ],
    bass: [65.41, 58.27, 51.91, 49.0],
    melody: [523.25, 622.25, 587.33, 466.16, 440.0, 523.25, 466.16, 392.0],
    pattern: ["KH", "H", ".", "KH", "SH", "H", "K", "H"],
  },
  samba: {
    bpm: 110,
    chords: [
      [293.66, 349.23, 440.0, 523.25], // Dm7
      [246.94, 293.66, 349.23, 440.0], // G9 feel
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0], // Am7
    ],
    bass: [73.42, 65.41, 65.41, 55.0],
    melody: [587.33, 659.25, 698.46, 587.33, 523.25, 659.25, 523.25, 440.0],
    pattern: ["KH", "H", "KH", "SH", "KH", "K", "SH", "H"],
  },
  running: {
    bpm: 118,
    chords: [
      [261.63, 329.63, 392.0, 493.88],
      [293.66, 349.23, 440.0, 523.25],
      [329.63, 392.0, 493.88, 587.33],
      [293.66, 349.23, 440.0, 523.25],
    ],
    bass: [65.41, 73.42, 82.41, 73.42],
    melody: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 783.99],
    pattern: ["KH", "H", "SH", "H", "KH", "H", "SH", "KH"],
  },
  wave: {
    bpm: 92,
    chords: [
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 392.0],
      [164.81, 220.0, 246.94, 329.63],
    ],
    bass: [55.0, 43.65, 49.0, 41.2],
    melody: [440.0, 523.25, 659.25, 523.25, 392.0, 493.88, 587.33, 493.88],
    pattern: ["KH", ".", "H", "K", "SH", ".", "H", "H"],
  },
  freeze: {
    bpm: 104,
    chords: [
      [246.94, 293.66, 369.99, 440.0],
      [220.0, 261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66, 369.99],
      [220.0, 261.63, 329.63, 392.0],
    ],
    bass: [61.74, 55.0, 49.0, 55.0],
    melody: [493.88, 587.33, 739.99, 659.25, 440.0, 523.25, 659.25, 587.33],
    pattern: ["KH", "K", "SH", "H", "KH", "H", "SH", "K"],
  },
  guitar: {
    bpm: 98,
    chords: [
      [196.0, 246.94, 293.66, 392.0], // G
      [164.81, 246.94, 329.63, 392.0], // Em7
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [146.83, 220.0, 293.66, 369.99], // D
    ],
    bass: [98.0, 82.41, 65.41, 73.42],
    melody: [392.0, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 587.33],
    pattern: ["KH", "H", "SH", "H", "KH", "H", "SH", "H"],
    acoustic: true,
  },
};

const danceWavCache = new Map<DanceStyle, string>();
let ambientWavUrl: string | null = null;

function getDanceWavUrl(style: DanceStyle): string {
  const existing = danceWavCache.get(style);
  if (existing) return existing;

  const groove = DANCE_GROOVES[style];
  const stepSec = 60 / groove.bpm / 2; // 8th notes
  const totalSteps = 32; // 4 bars * 8 eighth-notes
  const totalSamples = Math.floor(totalSteps * stepSec * SAMPLE_RATE);

  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  for (let step = 0; step < totalSteps; step++) {
    const tStart = Math.floor(step * stepSec * SAMPLE_RATE);
    const barIdx = Math.floor(step / 8) % groove.chords.length;
    const stepInBar = step % 8;
    const tok = groove.pattern[stepInBar];

    if (tok.includes("K")) mixKick(left, right, tStart, 0.58);
    if (tok.includes("S")) mixSnare(left, right, tStart, 0.34);
    if (tok.includes("H")) mixHat(left, right, tStart, 0.13, stepInBar % 2 === 0 ? 0.2 : -0.2);

    if (stepInBar === 0 || stepInBar === 3 || stepInBar === 6) {
      const bassNote = groove.bass[barIdx] * (stepInBar === 6 ? 2 : 1);
      mixBass(left, right, tStart, bassNote, stepSec * 1.9, 0.36);
    }

    if (stepInBar === 0 || stepInBar === 4 || (groove.acoustic && stepInBar === 6)) {
      mixRhodesChord(
        left,
        right,
        tStart,
        groove.chords[barIdx],
        stepSec * 3.8,
        groove.acoustic ? 0.32 : 0.28,
        groove.acoustic ? 0.022 : 0.01
      );
    }

    if (stepInBar === 1 || stepInBar === 3 || stepInBar === 5 || stepInBar === 7) {
      const melIdx = (barIdx * 2 + Math.floor(stepInBar / 2)) % groove.melody.length;
      mixLeadPluck(
        left,
        right,
        tStart,
        groove.melody[melIdx],
        stepSec * 1.6,
        0.14,
        step % 2 === 0 ? -0.22 : 0.22
      );
    }
  }

  const url = encodeStereoWav(left, right);
  danceWavCache.set(style, url);
  return url;
}

function getAmbientWavUrl(): string {
  if (ambientWavUrl) return ambientWavUrl;

  const stepSec = 2.8;
  const chords = [
    [174.61, 261.63, 329.63, 440.0],
    [164.81, 246.94, 293.66, 392.0],
    [146.83, 220.0, 261.63, 349.23],
    [130.81, 246.94, 293.66, 392.0],
  ];
  const bells = [659.25, 587.33, 523.25, 659.25];
  const totalSamples = Math.floor(chords.length * stepSec * SAMPLE_RATE);

  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  chords.forEach((c, idx) => {
    const startIdx = Math.floor(idx * stepSec * SAMPLE_RATE);
    mixRhodesChord(left, right, startIdx, c, stepSec * 1.15, 0.22, 0.035);
    mixLeadPluck(
      left,
      right,
      startIdx + Math.floor(0.45 * SAMPLE_RATE),
      bells[idx],
      1.3,
      0.08,
      0.24
    );
    mixLeadPluck(
      left,
      right,
      startIdx + Math.floor(1.55 * SAMPLE_RATE),
      bells[(idx + 1) % bells.length],
      1.2,
      0.06,
      -0.24
    );
  });

  ambientWavUrl = encodeStereoWav(left, right);
  return ambientWavUrl;
}

// ============================================================================
// PLAYBACK CONTROLLERS
// ============================================================================

let ambientAudio: HTMLAudioElement | null = null;
let ambientPlaying = false;

let danceAudio: HTMLAudioElement | null = null;
let dancePlaying = false;

export function toggleAmbientSound(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (ambientPlaying) {
      stopAmbientSound();
      return false;
    }
    if (dancePlaying) stopDanceMusic();

    const url = getAmbientWavUrl();
    if (!ambientAudio) {
      ambientAudio = new Audio(url);
      ambientAudio.loop = true;
      ambientAudio.volume = 0.52;
    } else if (ambientAudio.src !== url) {
      ambientAudio.src = url;
    }
    void ambientAudio.play();
    ambientPlaying = true;
    return true;
  } catch {
    return false;
  }
}

export function stopAmbientSound() {
  ambientPlaying = false;
  if (ambientAudio) {
    try {
      ambientAudio.pause();
      ambientAudio.currentTime = 0;
    } catch {
      // ignore
    }
  }
}

/** Pre-synthesizes all dance track WAVs silently so Play is 0ms instant. */
export function prewarmDanceAudio(style: DanceStyle) {
  if (typeof window === "undefined") return;
  try {
    getDanceWavUrl(style);
  } catch {
    // ignore
  }
}

export function startDanceMusic(style: DanceStyle): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (ambientPlaying) stopAmbientSound();
    const url = getDanceWavUrl(style);
    if (!danceAudio) {
      danceAudio = new Audio(url);
      danceAudio.loop = true;
      danceAudio.volume = 0.78;
    } else {
      danceAudio.src = url;
      danceAudio.loop = true;
      danceAudio.volume = 0.78;
    }
    void danceAudio.play();
    dancePlaying = true;
    return true;
  } catch {
    return false;
  }
}

export function setDanceMusicStyle(style: DanceStyle) {
  if (typeof window === "undefined") return;
  try {
    const url = getDanceWavUrl(style);
    if (!danceAudio) {
      danceAudio = new Audio(url);
      danceAudio.loop = true;
      danceAudio.volume = 0.78;
    } else if (danceAudio.src !== url) {
      danceAudio.src = url;
      danceAudio.loop = true;
      danceAudio.volume = 0.78;
    } else {
      danceAudio.currentTime = 0;
    }
    dancePlaying = true;
    void danceAudio.play();
  } catch {
    // ignore
  }
}

export function stopDanceMusic() {
  dancePlaying = false;
  if (danceAudio) {
    try {
      danceAudio.pause();
      danceAudio.currentTime = 0;
    } catch {
      // ignore
    }
  }
}

export function isDanceMusicPlaying(): boolean {
  return dancePlaying;
}
