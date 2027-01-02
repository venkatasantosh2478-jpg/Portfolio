// Plays the uploaded cinematic soundtrack (/intro-bgm.mp3) with smooth fade-in/fade-out.

const SRC = '/intro-bgm.mp3';
let el: HTMLAudioElement | null = null;
let fadeTimer: number | null = null;

function ensureAudio() {
  if (!el) {
    el = new Audio(SRC);
    el.preload = 'auto';
    el.loop = true;
    el.volume = 0;
  }
  return el;
}

function clearFade() {
  if (fadeTimer !== null) {
    window.clearInterval(fadeTimer);
    fadeTimer = null;
  }
}

function fadeTo(target: number, durationSeconds: number, onDone?: () => void) {
  const a = ensureAudio();
  clearFade();
  const steps = Math.max(1, Math.round(durationSeconds * 25));
  const start = a.volume;
  let i = 0;
  fadeTimer = window.setInterval(() => {
    i += 1;
    const t = Math.min(1, i / steps);
    a.volume = Math.max(0, Math.min(1, start + (target - start) * t));
    if (t >= 1) {
      clearFade();
      onDone?.();
    }
  }, (durationSeconds * 1000) / steps);
}

export function isBgmPlaying() {
  return el !== null && !el.paused && !el.ended;
}

export async function startBgm(fadeSeconds = 1.2, volume = 0.45): Promise<boolean> {
  try {
    const a = ensureAudio();
    if (a.paused) {
      a.volume = 0;
      await a.play();
    }
    fadeTo(volume, fadeSeconds);
    return true;
  } catch {
    return false;
  }
}

/** Kept as a no-op so Intro.tsx stays clean without overlaying a synthetic chime on the real soundtrack. */
export function playIntroChime() {}

export function stopBgm(fadeSeconds = 1.2) {
  if (!el) return;
  const a = el;
  fadeTo(0, fadeSeconds, () => {
    a.pause();
  });
}

export async function toggleBgm(): Promise<boolean> {
  if (isBgmPlaying()) {
    stopBgm(0.8);
    return false;
  }
  return startBgm(1.0, 0.42);
}
