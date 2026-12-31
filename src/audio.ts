import type { Game } from "./game/physics";
let ctx: AudioContext | undefined;
export function unlock() {
  if (!window.AudioContext) return;
  ctx ??= new AudioContext();
  void ctx.resume();
}
export const sound: Game["sound"] = (event) => {
  if (!ctx) return;
  const [start, end, duration] = {
    jump: [320, 720, 0.13],
    land: [150, 60, 0.08],
    save: [590, 1160, 0.38],
    letter: [480, 960, 0.36],
    pop: [150, 40, 0.32],
  }[event];
  const tone = ctx.createOscillator(),
    gain = ctx.createGain(),
    t = ctx.currentTime;
  tone.frequency.setValueAtTime(start, t);
  tone.frequency.exponentialRampToValueAtTime(end, t + duration);
  gain.gain.setValueAtTime(0.054, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  tone.connect(gain).connect(ctx.destination);
  tone.start();
  tone.stop(t + duration);
};

// A sparse bell accompaniment. All voices decay before the next chord.
const harmony = [
  [196, 293.66, 369.99, 493.88],
  [164.81, 246.94, 293.66, 440],
  [130.81, 196, 329.63, 493.88],
  [146.83, 220, 329.63, 369.99],
];
let musicTimer: number | undefined;
export function playMusic() {
  if (!ctx || musicTimer !== undefined) return;
  let beat = 0;
  function chime() {
    if (!ctx || document.hidden) return;
    const chord = harmony[Math.floor(beat / 8) % harmony.length];
    const slot = beat % 8;
    if (slot !== 3 && slot !== 7) {
      const pitch = chord[[0, 2, 1, 0, 3, 1, 2, 0][slot]];
      const t = ctx.currentTime,
        osc = ctx.createOscillator(),
        volume = ctx.createGain();
      osc.frequency.value = pitch * (slot === 6 ? 2 : 1);
      volume.gain.setValueAtTime(0, t);
      volume.gain.linearRampToValueAtTime(0.026, t + 0.06);
      volume.gain.exponentialRampToValueAtTime(0.0001, t + 2.35);
      osc.connect(volume).connect(ctx.destination);
      osc.start();
      osc.stop(t + 2.4);
    }
    beat++;
  }
  chime();
  musicTimer = window.setInterval(chime, 560);
}
export function silence() {
  window.clearInterval(musicTimer);
  musicTimer = undefined;
  void ctx?.suspend();
}
