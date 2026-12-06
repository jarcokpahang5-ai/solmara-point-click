// Drawing only, above the painted scene: the title, the hint line, the inventory strip,
// Mira's speech bubble, the victory banner, and the hotspot label that answers the cursor.
// The 1280x720 field is scaled to fit the window and centred, the margin filled dark.
import { FIELD, FONT, HOTSPOTS, ITEMS, LINES, PALETTE, TITLE, UI_FONT } from './config.js';
import { PLAY_AGAIN } from './state.js';

export const SCREEN_PLAY = 'play';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Wrap `text` to lines no wider than `maxWidth`, at the current font. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(next).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function createRenderer(canvas, painter) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const fonts = new Map();

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function font(size, family) {
    const key = `${size}|${family}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${family}`);
    return fonts.get(key);
  }

  function text(value, x, y, size, color, align, family) {
    context.font = font(size, family ?? UI_FONT);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  /** Window (client) coordinates to logical field coordinates. */
  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - view.x / (window.devicePixelRatio || 1)) / (view.scale / (window.devicePixelRatio || 1)),
      y: (clientY - rect.top - view.y / (window.devicePixelRatio || 1)) / (view.scale / (window.devicePixelRatio || 1)),
    };
  }

  function drawKeyIcon(x, y, scale) {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    context.strokeStyle = PALETTE.brass;
    context.fillStyle = PALETTE.brass;
    context.lineWidth = 3;
    context.beginPath();
    ctxArc(context, -8, 0, 7);
    context.stroke();
    context.beginPath();
    ctxArc(context, -8, 0, 3);
    context.fill();
    context.beginPath();
    context.moveTo(-1, 0);
    context.lineTo(16, 0);
    context.lineTo(16, 6);
    context.moveTo(11, 0);
    context.lineTo(11, 6);
    context.stroke();
    context.restore();
  }

  function ctxArc(ctx, x, y, r) {
    ctx.arc(x, y, r, 0, Math.PI * 2);
  }

  function drawMatchesIcon(x, y, scale) {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    context.fillStyle = '#8e2f32';
    rr(context, -14, -8, 28, 16, 3);
    context.fill();
    context.fillStyle = '#f7ead2';
    context.fillRect(-10, -4, 20, 8);
    context.strokeStyle = '#e8c98a';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(-8, 10);
    context.lineTo(-4, 2);
    context.moveTo(0, 10);
    context.lineTo(4, 2);
    context.moveTo(8, 10);
    context.lineTo(12, 2);
    context.stroke();
    context.fillStyle = '#c96f3f';
    context.beginPath();
    ctxArc(context, -4, 1, 2);
    context.fill();
    context.beginPath();
    ctxArc(context, 4, 1, 2);
    context.fill();
    context.beginPath();
    ctxArc(context, 12, 1, 2);
    context.fill();
    context.restore();
  }

  function drawItemIcon(id, x, y, scale) {
    if (id === 'key') drawKeyIcon(x, y, scale);
    else drawMatchesIcon(x, y, scale);
  }

  function drawInventory(state, game) {
    context.fillStyle = '#1d150e';
    context.fillRect(0, FIELD.sceneHeight, FIELD.width, FIELD.height - FIELD.sceneHeight);
    context.fillStyle = PALETTE.beamDark;
    context.fillRect(0, FIELD.sceneHeight, FIELD.width, 4);
    // Hint line, centred above the slots.
    text(state.hint, FIELD.width / 2, 626, 19, PALETTE.hint, 'center', FONT);
    text('Inventory', 60, 668, 17, PALETTE.muted, 'left');
    const items = game.inventory();
    for (let index = 0; index < 2; index += 1) {
      const slot = game.slotRect(index);
      const selected = index < items.length && state.selected === items[index];
      context.fillStyle = PALETTE.slot;
      rr(context, slot.x, slot.y, slot.width, slot.height, 8);
      context.fill();
      context.strokeStyle = selected ? PALETTE.selected : PALETTE.slotEdge;
      context.lineWidth = selected ? 3 : 2;
      rr(context, slot.x, slot.y, slot.width, slot.height, 8);
      context.stroke();
      if (index < items.length) {
        drawItemIcon(items[index], slot.x + 40, slot.y + 26, 1.15);
        text(ITEMS[items[index]].name, slot.x + 40, slot.y + 56, 13, selected ? PALETTE.selected : PALETTE.text, 'center');
      } else {
        text('—', slot.x + 40, slot.y + 44, 20, PALETTE.muted, 'center');
      }
    }
    // Keyboard hint, right side.
    text('Click to explore · 1–2 select item · Esc closes dialogue', 1220, 668, 14, PALETTE.muted, 'right');
  }

  function drawTitle(state) {
    // A soft dark shadow first, so the pale title reads on the pale wall.
    context.font = font(30, FONT);
    context.fillStyle = 'rgba(60,30,10,0.55)';
    context.textAlign = 'center';
    context.fillText(TITLE, 642, 48);
    text(TITLE, 640, 46, 30, state.lanternLit ? '#ffe9b0' : PALETTE.text, 'center', FONT);
    text('a point-and-click tale in one room', 640, 68, 15, '#6b4423', 'center', FONT);
  }

  function drawBubble(state) {
    if (!state.dialogue) return;
    context.font = font(19, FONT);
    const lines = wrapText(context, state.dialogue, 300);
    const width = 336;
    const height = 24 + lines.length * 26 + 14;
    const x = 300;
    const y = 168;
    context.fillStyle = 'rgba(0,0,0,0.25)';
    rr(context, x + 4, y + 5, width, height, 14);
    context.fill();
    context.fillStyle = PALETTE.bubble;
    rr(context, x, y, width, height, 14);
    context.fill();
    // Tail down toward Mira's head.
    context.beginPath();
    context.moveTo(x + 155, y + height - 2);
    context.lineTo(x + 180, y + height + 22);
    context.lineTo(x + 205, y + height - 2);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.bubbleText;
    context.textAlign = 'left';
    context.textBaseline = 'alphabetic';
    lines.forEach((line, index) => {
      context.fillText(line, x + 18, y + 30 + index * 26);
    });
    text('Mira', x + 18, y - 8, 14, PALETTE.hint, 'left');
  }

  function drawHotspotLabel(state) {
    if (!state.hover || state.hover.startsWith('item:') || state.hover === 'play-again') return;
    const spot = HOTSPOTS[state.hover];
    if (!spot) return;
    context.font = font(15, UI_FONT);
    const label = spot.label;
    const width = context.measureText(label).width + 22;
    const x = Math.min(Math.max(spot.x + spot.width / 2 - width / 2, 8), FIELD.width - width - 8);
    const y = spot.y - 30;
    context.fillStyle = 'rgba(20,14,8,0.85)';
    rr(context, x, y, width, 24, 12);
    context.fill();
    text(label, x + width / 2, y + 17, 15, PALETTE.text, 'center');
  }

  function drawVictory(state) {
    if (!state.won) return;
    // No full-scene dim: the lit lantern, the cat and the fireflies stay visible around it.
    const panelX = 340;
    const panelY = 210;
    const panelW = 600;
    const panelH = 240;
    context.fillStyle = 'rgba(0,0,0,0.35)';
    rr(context, panelX + 5, panelY + 6, panelW, panelH, 18);
    context.fill();
    context.fillStyle = PALETTE.panel;
    rr(context, panelX, panelY, panelW, panelH, 18);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 3;
    rr(context, panelX, panelY, panelW, panelH, 18);
    context.stroke();
    text(LINES.win, 640, panelY + 72, 44, '#ffd977', 'center', FONT);
    text(LINES.winSub, 640, panelY + 118, 20, PALETTE.text, 'center', FONT);
    text('Momo purrs. The fireflies drift in. Dusk can wait.', 640, panelY + 148, 16, PALETTE.muted, 'center', FONT);
    const button = PLAY_AGAIN;
    const hovered = state.hover === 'play-again';
    context.fillStyle = hovered ? '#e8b45c' : PALETTE.brass;
    rr(context, button.x, button.y, button.width, button.height, 12);
    context.fill();
    text('Play again', 640, button.y + 37, 22, '#241a12', 'center', FONT);
  }

  function drawFakeCursor(state) {
    // In a staged screenshot there is no real mouse: paint the cursor where the player
    // would be pointing, over the chest, so the play shot reads as mid-click.
    if (state.fakeCursor) {
      const { x, y } = state.fakeCursor;
      context.save();
      context.shadowColor = 'rgba(0,0,0,0.5)';
      context.shadowBlur = 4;
      context.shadowOffsetY = 2;
      context.fillStyle = '#ffffff';
      context.strokeStyle = '#222222';
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x, y + 20);
      context.lineTo(x + 5.5, y + 14.5);
      context.lineTo(x + 9, y + 22);
      context.lineTo(x + 11.5, y + 20.5);
      context.lineTo(x + 8, y + 13);
      context.lineTo(x + 14.5, y + 13);
      context.closePath();
      context.fill();
      context.stroke();
      context.restore();
    }
  }

  /** Paint one frame: the scene, then the title, bubble, inventory and banner over it. */
  function draw(game, time) {
    const state = game.state;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    painter.drawScene(context, state, time);
    drawTitle(state);
    drawBubble(state);
    drawInventory(state, game);
    drawHotspotLabel(state);
    drawVictory(state);
    drawFakeCursor(state);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toLogical, view };
}
