// Keyboard and pointer input. Clicks are queued with their logical coordinates and taken once
// by the loop, so a click between two frames is never lost and never counted twice. Hovering a
// hotspot shows its label and a pointer cursor. Number keys 1-2 select inventory items, Esc
// closes a spoken line.
export const ACTION_CLOSE_DIALOGUE = 1;

const SELECT_KEYS = { Digit1: 0, Digit2: 1, Numpad1: 0, Numpad2: 1 };

export function createInput(canvas, renderer, game) {
  let actions = 0;
  const clicks = [];

  function updateHover(clientX, clientY) {
    const point = renderer.toLogical(clientX, clientY);
    const hover = game.hoverAt(point.x, point.y);
    game.state.hover = hover;
    canvas.style.cursor = hover ? 'pointer' : 'default';
    return point;
  }

  canvas.addEventListener('pointermove', (event) => updateHover(event.clientX, event.clientY));
  canvas.addEventListener('pointerdown', (event) => {
    const point = updateHover(event.clientX, event.clientY);
    clicks.push(point);
  });
  canvas.addEventListener('pointerleave', () => {
    game.state.hover = null;
    canvas.style.cursor = 'default';
  });

  window.addEventListener('keydown', (event) => {
    if (event.code in SELECT_KEYS) {
      const items = game.inventory();
      const index = SELECT_KEYS[event.code];
      if (index < items.length) {
        const item = items[index];
        game.state.selected = game.state.selected === item ? null : item;
      }
      event.preventDefault();
    } else if (event.code === 'Escape') {
      if (!event.repeat) actions |= ACTION_CLOSE_DIALOGUE;
      event.preventDefault();
    }
  });

  return {
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The queued clicks since the last call, as logical {x, y} points. */
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
  };
}
