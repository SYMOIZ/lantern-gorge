// Synthesised sound effects (Web Audio), so the game ships no audio files.
let ctx;
let muted = false;

export function unlock() {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type = 'sine', vol = 0.15, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur);
}

export const sfx = {
  flap: () => tone(330, 0.09, 'triangle', 0.14),
  point: () => [784, 1047].forEach((f, i) => tone(f, 0.14, 'sine', 0.16, i * 0.06)),
  crash: () => tone(110, 0.5, 'sawtooth', 0.18),
};
