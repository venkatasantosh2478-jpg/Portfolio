// Lightweight cinematic ambient synth built with the Web Audio API.
// Zero external MP3s, zero copyright risk, instant start, smooth fade in/out.

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let oscs: OscillatorNode[] = [];
let lfo: OscillatorNode | null = null;
let active = false;

export function isBgmPlaying() {
  return active && ctx !== null && ctx.state === 'running';
}

export async function startBgm(fadeSeconds = 1.6, volume = 0.14): Promise<boolean> {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    if (!ctx) {
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, ctx.currentTime);
      filter.Q.setValueAtTime(1.2, ctx.currentTime);

      // Slow filter sweep for atmospheric movement
      lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.11, ctx.currentTime);
      lfoGain.gain.setValueAtTime(220, ctx.currentTime);
      lfo.connect(lfoGain).connect(filter.frequency);
      lfo.start();

      // Warm cinematic chord: D2 + A2 + F#3 (soft detuned) + A3 shimmer
      const freqs: { f: number; type: OscillatorType; g: number; detune?: number }[] = [
        { f: 73.42, type: 'sine', g: 0.42 },       // D2 sub
        { f: 110.0, type: 'triangle', g: 0.22 },   // A2 fifth
        { f: 146.83, type: 'sine', g: 0.18, detune: -5 }, // D3 warm
        { f: 146.83, type: 'sine', g: 0.18, detune: 5 },  // D3 chorus
        { f: 220.0, type: 'sine', g: 0.08, detune: 3 },   // A3 shimmer
        { f: 277.18, type: 'sine', g: 0.05 },      // C#4 maj7 color
      ];

      oscs = freqs.map(({ f, type, g, detune }) => {
        const o = ctx!.createOscillator();
        const og = ctx!.createGain();
        o.type = type;
        o.frequency.setValueAtTime(f, ctx!.currentTime);
        if (detune) o.detune.setValueAtTime(detune, ctx!.currentTime);
        og.gain.setValueAtTime(g, ctx!.currentTime);
        o.connect(og).connect(filter);
        o.start();
        return o;
      });

      filter.connect(master).connect(ctx.destination);
    }

    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const now = ctx.currentTime;
    master!.gain.cancelScheduledValues(now);
    master!.gain.setValueAtTime(Math.max(0.0001, master!.gain.value), now);
    master!.gain.exponentialRampToValueAtTime(volume, now + fadeSeconds);
    active = ctx.state === 'running';
    return active;
  } catch {
    return false;
  }
}

export function playIntroChime() {
  try {
    if (!ctx || ctx.state !== 'running' || !master) return;
    const now = ctx.currentTime;
    [587.33, 880.0, 1174.66].forEach((freq, i) => {
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, now + i * 0.14);
      g.gain.setValueAtTime(0.0001, now + i * 0.14);
      g.gain.exponentialRampToValueAtTime(0.06, now + i * 0.14 + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 2.2);
      o.connect(g).connect(ctx!.destination);
      o.start(now + i * 0.14);
      o.stop(now + i * 0.14 + 2.3);
    });
  } catch {
    // Ignore audio errors safely
  }
}

export function stopBgm(fadeSeconds = 1.2) {
  active = false;
  if (!ctx || !master) return;
  try {
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
    master.gain.exponentialRampToValueAtTime(0.0001, now + fadeSeconds);
    setTimeout(() => {
      if (!active && ctx && ctx.state === 'running') {
        ctx.suspend().catch(() => {});
      }
    }, Math.ceil(fadeSeconds * 1000) + 120);
  } catch {
    // Ignore
  }
}

export async function toggleBgm(): Promise<boolean> {
  if (isBgmPlaying()) {
    stopBgm(0.8);
    return false;
  }
  return startBgm(1.2, 0.11);
}
