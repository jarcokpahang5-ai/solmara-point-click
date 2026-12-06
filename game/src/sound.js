// Tiny synthesized sound: WebAudio bleeps only, no files, no network. Everything is guarded,
// so a browser without audio (or with autoplay blocked) plays the game in silence instead of
// breaking. Sound starts only after the player's first click.
let context = null;

function audio() {
  if (context) return context;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
    return context;
  } catch {
    return null;
  }
}

function blip(frequency, seconds, type, volume, when) {
  const ctx = audio();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0, ctx.currentTime + when);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + when + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + seconds);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(ctx.currentTime + when);
    oscillator.stop(ctx.currentTime + when + seconds + 0.05);
  } catch {
    // Sound is garnish; never let it break the game.
  }
}

/** A soft click for any hotspot. */
export function playClick() {
  blip(660, 0.08, 'sine', 0.08, 0);
}

/** A bright two-note chime for finding or picking something up. */
export function playPickup() {
  blip(880, 0.12, 'sine', 0.1, 0);
  blip(1320, 0.16, 'sine', 0.08, 0.09);
}

/** A low wooden clunk for the chest opening. */
export function playUnlock() {
  blip(220, 0.12, 'triangle', 0.12, 0);
  blip(330, 0.14, 'triangle', 0.1, 0.08);
}

/** A warm little arpeggio for the lantern lighting and the win. */
export function playWin() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((note, index) => blip(note, 0.3, 'sine', 0.1, index * 0.11));
}

/** The sound for what a click did, by the result state.js reported. */
export function playFor(result) {
  if (result === 'win') playWin();
  else if (result === 'found-key' || result === 'opened') {
    playPickup();
    if (result === 'opened') playUnlock();
  } else if (result === 'locked' || result === 'dark') blip(180, 0.1, 'triangle', 0.08, 0);
  else if (result) playClick();
}
