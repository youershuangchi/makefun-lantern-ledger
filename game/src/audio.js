// Tiny WebAudio cues, made in code: paper snap, candle chime, low ledger thud.
let ctx = null;
let muted = false;

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sfx = {
  play() { tone(660, 0.12, "triangle", 0.12, 990); },
  pair() { tone(880, 0.16, "sine", 0.14); setTimeout(() => tone(1174, 0.2, "sine", 0.12), 70); },
  festival() { [523, 659, 784, 1046].forEach((f, i) =>
    setTimeout(() => tone(f, 0.24, "triangle", 0.13), i * 80)); },
  hurt() { tone(160, 0.28, "sawtooth", 0.1, 82); },
  shield() { tone(392, 0.18, "sine", 0.1, 523); },
  win() { [392, 523, 659, 784, 1046].forEach((f, i) =>
    setTimeout(() => tone(f, 0.4, "triangle", 0.14), i * 130)); },
  lose() { [392, 330, 262, 196].forEach((f, i) =>
    setTimeout(() => tone(f, 0.42, "sine", 0.12), i * 160)); },
};
