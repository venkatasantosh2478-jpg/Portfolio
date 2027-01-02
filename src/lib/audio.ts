// Plays the uploaded cinematic soundtrack (/intro-bgm.mp3) during the intro ONLY,
// with smooth fade-in on open and smooth fade-out when the intro ends.

const SRC = '/intro-bgm.mp3';
let el: HTMLAudioElement | null = null;
let fadeTimer: number | null = null;

function ensureAudio() {
  if (!el) {
    el = new Audio(SRC);
    el.preload = 'auto';
    el.loop = false;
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

export async function startBgm(fadeSeconds = 0.7, volume = 0.55): Promise<boolean> {
  try {
    const a = ensureAudio();
    if (a.paused) {
      a.currentTime = 0;
      a.volume = 0;
      await a.play();
    }
    fadeTo(volume, fadeSeconds);
    return true;
  } catch {
    return false;
  }
}

export function stopBgm(fadeSeconds = 0.9) {
  if (!el) return;
  const a = el;
  fadeTo(0, fadeSeconds, () => {
    a.pause();
    a.currentTime = 0;
  });
}
