// Every tuning number, colour, hotspot and line of dialogue in one place. The cottage is a
// fixed 1280x720 logical scene; the renderer scales it to the window, so no rule below depends
// on the screen size. The scene strip is y 0..600; the bottom strip y 600..720 holds the hint
// line and the inventory.

export const FIELD = { width: 1280, height: 720, sceneHeight: 600, floorY: 560 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PALETTE = {
  backdrop: '#14100c',
  wall: '#c98f5f',
  wallDark: '#a86f42',
  wallLight: '#e0aa72',
  beam: '#5d3a1e',
  beamDark: '#452a14',
  floor: '#7a4e28',
  floorDark: '#5f3a1c',
  floorLight: '#96683a',
  rug: '#8e2f32',
  rugEdge: '#d9a441',
  rugInner: '#b8452f',
  night: '#1c2340',
  nightDeep: '#0e1226',
  moon: '#f4e9c8',
  rain: '#9db4d8',
  brass: '#d9a441',
  brassDark: '#9c7422',
  iron: '#3a3f4a',
  chestWood: '#6e4520',
  chestDark: '#4c2d12',
  bookRed: '#a83a32',
  bookBlue: '#33507a',
  bookGreen: '#4a6b3a',
  bookGold: '#c9973f',
  miraHair: '#7a3b1e',
  miraSkin: '#f2c9a0',
  miraDress: '#2f6f6a',
  miraApron: '#e8dcc3',
  miraShawl: '#c96f3f',
  cat: '#d98a3d',
  catDark: '#a86424',
  glowWarm: '#ffb85c',
  flame: '#ffcf7a',
  panel: '#241a12',
  panelEdge: '#d9a441',
  text: '#f7ead2',
  muted: '#cbb28a',
  hint: '#ffe9b0',
  bubble: '#fdf6e3',
  bubbleText: '#3a2a18',
  slot: '#2e2115',
  slotEdge: '#8a6a42',
  selected: '#ffd977',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Hotspots, in logical coordinates. The three puzzle ones are lantern, rug and chest. */
export const HOTSPOTS = {
  lantern: { x: 776, y: 104, width: 88, height: 156, label: 'Brass lantern' },
  rug: { x: 360, y: 516, width: 560, height: 96, label: 'Woven rug' },
  chest: { x: 968, y: 452, width: 196, height: 148, label: 'Locked chest' },
  cat: { x: 772, y: 528, width: 160, height: 72, label: 'Sleeping cat' },
  window: { x: 58, y: 52, width: 214, height: 268, label: 'Rainy window' },
  bookshelf: { x: 1012, y: 58, width: 212, height: 288, label: 'Bookshelf' },
  mira: { x: 428, y: 288, width: 118, height: 272, label: 'Mira' },
};

/** The order hotspots are checked when a click lands inside more than one. */
export const HOTSPOT_ORDER = ['lantern', 'chest', 'cat', 'rug', 'mira', 'window', 'bookshelf'];

export const ITEMS = {
  key: { name: 'Brass key', blurb: 'A small brass key, warm from the floorboards.' },
  matches: { name: 'Matches', blurb: 'A box of matches, dry as bone.' },
};

export const LINES = {
  opening: 'The storm blew our light out… and I cannot find the matches anywhere.',
  lanternDark: 'The lantern is dark. I need light — matches, maybe?',
  lanternLit: 'It burns! Oh, thank the lighthouse stars — the light is back!',
  rugFound: 'Something glints under the rug… a brass key! I wonder what it opens.',
  rugAgain: 'Just floorboards under the rug now. The key was the treasure.',
  chestLocked: 'Locked tight. There must be a key somewhere in this cottage.',
  chestWithKey: 'Locked tight — but this brass key looks like it fits…',
  chestOpened: 'It opens! Matches, tucked away safe and dry. Now — the lantern!',
  chestOpenAgain: 'Empty now, but it kept the matches safe through the storm.',
  chestNoKey: 'Locked. If only I had the key…',
  catSleep: 'Momo is asleep on the rug. Even the storm cannot wake her.',
  catAwake: 'Momo stretches, blinking at the light. She missed it too.',
  window: 'Rain hammers the glass. The lighthouse beam sweeps past, far away.',
  bookshelf: 'Keeper’s log, tide tables, and my grandmother’s book of knots.',
  mira: 'Me? I am Mira, keeper’s apprentice. Tonight, keeper of one small light.',
  needMatches: 'The lantern needs a flame. The matches are in the chest — if I can open it.',
  needKey: 'The chest is locked. The key has to be somewhere close…',
  win: 'The light is back!',
  winSub: 'Mira’s cottage glows again. The storm can grumble all it likes.',
  hintStart: 'Click around — something glints under the rug…',
  hintKey: 'A brass key! Try it on the locked chest.',
  hintMatches: 'Matches in hand — light the lantern!',
  hintDone: 'The cottage is warm again. Click “Play again” for another evening.',
};

export const TITLE = 'The Lantern Keeper’s Cottage';
export const SUBTITLE = 'a point-and-click tale in one room';
