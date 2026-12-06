// The game's rules and state, with no drawing and no browser in it: the puzzle chain, the
// inventory, Mira's dialogue and the win. A click is answered at once (a cursor that says what
// answers back), and every hotspot remembers what the player already did.
import { FIELD, HOTSPOTS, HOTSPOT_ORDER, LINES } from './config.js';

/** How long a spoken line stays up, in seconds, in the live game. */
export const DIALOGUE_SECONDS = 5;

export const PLAY_AGAIN = { x: 520, y: 372, width: 240, height: 56 };

function inside(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.width && y >= rect.y && y < rect.y + rect.height;
}

export function createGame() {
  const state = {
    hasKey: false,
    chestOpen: false,
    hasMatches: false,
    lanternLit: false,
    won: false,
    catAwake: false,
    selected: null,
    dialogue: LINES.opening,
    dialogueUntil: Infinity,
    hover: null,
    time: 0,
    hint: LINES.hintStart,
    clicks: 0,
  };

  function say(text, sticky) {
    state.dialogue = text;
    state.dialogueUntil = sticky ? Infinity : state.time + DIALOGUE_SECONDS;
  }

  function hint() {
    if (state.won) state.hint = LINES.hintDone;
    else if (state.hasMatches) state.hint = LINES.hintMatches;
    else if (state.hasKey) state.hint = LINES.hintKey;
    else state.hint = LINES.hintStart;
  }

  function reset() {
    state.hasKey = false;
    state.chestOpen = false;
    state.hasMatches = false;
    state.lanternLit = false;
    state.won = false;
    state.catAwake = false;
    state.selected = null;
    state.clicks = 0;
    state.hover = null;
    state.fakeCursor = null;
    state.hint = LINES.hintStart;
    say(LINES.opening, true);
  }

  /** The inventory, in slot order: every object Mira carries, as item ids. */
  function inventory() {
    const items = [];
    if (state.hasKey) items.push('key');
    if (state.hasMatches) items.push('matches');
    return items;
  }

  function lightLantern() {
    state.lanternLit = true;
    state.won = true;
    state.catAwake = true;
    state.selected = null;
    say(LINES.lanternLit, true);
    hint();
  }

  function openChest() {
    state.chestOpen = true;
    state.hasMatches = true;
    state.selected = 'matches';
    say(LINES.chestOpened, true);
    hint();
  }

  function useLantern() {
    if (state.lanternLit) {
      say('It burns steady and warm. Best light in the whole village.', false);
      return 'lit';
    }
    if (state.selected === 'matches') {
      lightLantern();
      return 'win';
    }
    say(LINES.lanternDark, false);
    return 'dark';
  }

  function useRug() {
    if (!state.hasKey) {
      state.hasKey = true;
      state.selected = 'key';
      say(LINES.rugFound, true);
      hint();
      return 'found-key';
    }
    say(LINES.rugAgain, false);
    return 'searched';
  }

  function useChest() {
    if (state.chestOpen) {
      say(LINES.chestOpenAgain, false);
      return 'open';
    }
    if (state.selected === 'key' || state.hasKey) {
      openChest();
      return 'opened';
    }
    say(LINES.chestLocked, false);
    return 'locked';
  }

  function useCat() {
    if (state.won) {
      state.catAwake = true;
      say(LINES.catAwake, false);
      return 'awake';
    }
    say(LINES.catSleep, false);
    return 'asleep';
  }

  function useHotspot(id) {
    switch (id) {
      case 'lantern': return useLantern();
      case 'rug': return useRug();
      case 'chest': return useChest();
      case 'cat': return useCat();
      case 'window': say(LINES.window, false); return 'look';
      case 'bookshelf': say(LINES.bookshelf, false); return 'look';
      case 'mira': say(LINES.mira, false); return 'look';
      default: return null;
    }
  }

  /** The inventory strip's slot rectangles, in logical coordinates. */
  function slotRect(index) {
    return { x: 560 + index * 92, y: 640, width: 80, height: 64 };
  }

  /**
   * Answer a click at logical (x, y). Returns what happened: 'win', 'found-key', 'opened',
   * 'locked', 'dark', 'select', 'play-again', 'look', 'searched', 'open', 'lit', 'asleep',
   * 'awake', or null when the click hit nothing.
   */
  function click(x, y) {
    state.clicks += 1;
    if (state.won && inside(PLAY_AGAIN, x, y)) {
      reset();
      return 'play-again';
    }
    const items = inventory();
    for (let index = 0; index < items.length; index += 1) {
      if (inside(slotRect(index), x, y)) {
        const item = items[index];
        state.selected = state.selected === item ? null : item;
        say(item === 'key' ? 'The brass key — it must fit something.' : 'Matches. Dry, thank goodness.', false);
        return 'select';
      }
    }
    for (const id of HOTSPOT_ORDER) {
      if (inside(HOTSPOTS[id], x, y)) return useHotspot(id);
    }
    return null;
  }

  function hoverAt(x, y) {
    for (const id of HOTSPOT_ORDER) {
      if (inside(HOTSPOTS[id], x, y)) return id;
    }
    const items = inventory();
    for (let index = 0; index < items.length; index += 1) {
      if (inside(slotRect(index), x, y)) return `item:${items[index]}`;
    }
    if (state.won && inside(PLAY_AGAIN, x, y)) return 'play-again';
    return null;
  }

  /** Advance the clock; dialogue lines fade when their time is up. */
  function step(dt) {
    state.time += dt;
    if (state.dialogue && state.time > state.dialogueUntil) state.dialogue = null;
  }

  return { state, reset, click, hoverAt, inventory, slotRect, say, step, useHotspot };
}
