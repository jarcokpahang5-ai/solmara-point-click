// The screenshot scenes behind ?shot=start|play|end. Each one sets the real game state
// directly — no autopilot, no faking — so every frame is what a short game really looks like,
// and the same seed always gives the same frame. The clock is frozen, so shimmer, rain and
// fireflies sit still.
import { HOTSPOTS, LINES } from './config.js';

const SHOT_TIME = 1.2;

/**
 * Set `game` to the named scene (start, play or end; any other name is start) and freeze its
 * clock, so the renderer paints a deterministic frame.
 */
export function stageShot(name, game) {
  const state = game.state;
  game.reset();
  state.time = SHOT_TIME;
  if (name === 'play') {
    // Mid-play: the key is found and selected, the chest is the next move, Mira is talking.
    state.hasKey = true;
    state.selected = 'key';
    state.hover = 'chest';
    state.fakeCursor = { x: HOTSPOTS.chest.x + 90, y: HOTSPOTS.chest.y + 60 };
    game.say(LINES.chestWithKey, true);
    state.hint = LINES.hintKey;
    return;
  }
  if (name === 'end') {
    // Won: the lantern burns, the cat is awake, the banner is up, fireflies drift in.
    state.hasKey = true;
    state.chestOpen = true;
    state.hasMatches = true;
    state.lanternLit = true;
    state.won = true;
    state.catAwake = true;
    state.selected = null;
    state.dialogue = null;
    state.hint = LINES.hintDone;
    return;
  }
  // Start: the opening scene — Mira idle, the room dark, the rug glinting, Mira speaking.
  game.say(LINES.opening, true);
  state.hint = LINES.hintStart;
}
