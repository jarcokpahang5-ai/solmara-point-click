// Boot and the one loop: clicks and keys are taken every frame, the world advances in fixed
// 1/60 s steps, and the renderer paints what is there. Mira's idle bob, the cat's breathing,
// the lantern's flicker and the fireflies all run on the same clock.
//
// ?seed=N fixes the room's decoration. ?shot=start|play|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createGame } from './state.js';
import { createPainter } from './paint.js';
import { createRenderer } from './render.js';
import { ACTION_CLOSE_DIALOGUE, createInput } from './input.js';
import { playFor } from './sound.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame();
const painter = createPainter(createRandom(seed));
const renderer = createRenderer(canvas, painter);

/** Exposed for playtests: the live game state, so a probe can click and read the result. */
window.__game = game;

function runShot(name) {
  stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game, game.state.time);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, renderer, game);
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function handleInput() {
    const actions = input.takeActions();
    if (actions & ACTION_CLOSE_DIALOGUE && game.state.dialogue) {
      game.state.dialogue = null;
      announce('Dialogue closed.');
    }
    for (const point of input.takeClicks()) {
      const result = game.click(point.x, point.y);
      playFor(result);
      if (result === 'win') announce('The lantern is lit. The light is back!');
      else if (result === 'found-key') announce('You found a brass key.');
      else if (result === 'opened') announce('The chest opens. Matches inside!');
      else if (result === 'play-again') announce('A new evening begins.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleInput();
    while (accumulator >= STEP) {
      game.step(STEP);
      accumulator -= STEP;
    }
    renderer.draw(game, game.state.time);
  }

  announce('The Lantern Keeper’s Cottage. Click around the cottage to explore.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
