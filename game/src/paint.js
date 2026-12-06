// Drawing only: the cottage itself, painted on canvas — layered gradients, soft shadows, a
// glow that warms the room when the lantern is lit. No assets, no network: every brush stroke
// is code, and the decoration (wall blotches, rain, books, fireflies) is seeded, so the same
// seed always paints the same room.
import { FIELD, HOTSPOTS, PALETTE } from './config.js';

const TAU = Math.PI * 2;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
}

/** One filled dot: its own path, so no line ever joins two dots (canvas arc() links them). */
function dot(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

function sparkle(ctx, x, y, size, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fill();
  ctx.restore();
}

export function createPainter(random) {
  // Seeded decoration, fixed once at boot.
  const blotches = [];
  for (let i = 0; i < 26; i += 1) {
    blotches.push({
      x: 40 + random() * 1200, y: 20 + random() * 480,
      r: 30 + random() * 90, a: 0.03 + random() * 0.05,
      light: random() > 0.5,
    });
  }
  const rain = [];
  for (let i = 0; i < 22; i += 1) {
    rain.push({ x: 66 + random() * 196, y: 60 + random() * 248, len: 14 + random() * 18, a: 0.25 + random() * 0.4 });
  }
  const books = [];
  const bookColors = [PALETTE.bookRed, PALETTE.bookBlue, PALETTE.bookGreen, PALETTE.bookGold, '#7a4a6e', '#b06a2e'];
  for (let shelf = 0; shelf < 3; shelf += 1) {
    let x = 1024;
    while (x < 1208) {
      const w = 12 + random() * 14;
      books.push({ shelf, x, w, h: 34 + random() * 16, color: bookColors[Math.floor(random() * bookColors.length)] });
      x += w + 2;
    }
  }
  const fireflies = [];
  for (let i = 0; i < 9; i += 1) {
    fireflies.push({ x: 120 + random() * 1040, y: 120 + random() * 380, r: 2 + random() * 2.5, phase: random() * TAU });
  }
  const floorTones = [];
  for (let i = 0; i < 7; i += 1) floorTones.push(0.85 + random() * 0.3);

  function drawRoom(ctx, state, time) {
    // Wall: warm plaster, lighter near the top.
    const wall = ctx.createLinearGradient(0, 0, 0, 520);
    wall.addColorStop(0, PALETTE.wallLight);
    wall.addColorStop(0.6, PALETTE.wall);
    wall.addColorStop(1, PALETTE.wallDark);
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, FIELD.width, 520);
    for (const b of blotches) {
      ctx.fillStyle = b.light ? '#f2c184' : '#8a5a30';
      ctx.globalAlpha = b.a;
      ellipse(ctx, b.x, b.y, b.r, b.r * 0.6);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Wooden beams: ceiling beam and two posts.
    ctx.fillStyle = PALETTE.beam;
    ctx.fillRect(0, 0, FIELD.width, 26);
    ctx.fillStyle = PALETTE.beamDark;
    ctx.fillRect(0, 20, FIELD.width, 6);
    ctx.fillStyle = PALETTE.beam;
    ctx.fillRect(300, 26, 18, 494);
    ctx.fillRect(962, 26, 18, 494);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(300, 26, 4, 494);
    ctx.fillRect(962, 26, 4, 494);
    // Floor: planks with a warm sheen.
    for (let i = 0; i < 7; i += 1) {
      const y = 520 + i * 12;
      ctx.fillStyle = i % 2 ? PALETTE.floor : PALETTE.floorDark;
      ctx.globalAlpha = floorTones[i];
      ctx.fillRect(0, y, FIELD.width, 12);
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(0, y, FIELD.width, 1);
    }
    ctx.fillStyle = PALETTE.floorLight;
    ctx.globalAlpha = 0.12;
    ctx.fillRect(0, 520, FIELD.width, 10);
    ctx.globalAlpha = 1;
    // Moonlight spilling from the window onto the floor, barely there.
    ctx.save();
    ctx.globalAlpha = state.lanternLit ? 0.05 : 0.08;
    ctx.fillStyle = '#dfe9ff';
    ctx.beginPath();
    ctx.moveTo(90, 520);
    ctx.lineTo(300, 520);
    ctx.lineTo(360, 600);
    ctx.lineTo(60, 600);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawWindow(ctx) {
    const { x, y, width: w, height: h } = HOTSPOTS.window;
    ctx.fillStyle = PALETTE.beamDark;
    rr(ctx, x - 8, y - 8, w + 16, h + 16, 10);
    ctx.fill();
    const sky = ctx.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, PALETTE.nightDeep);
    sky.addColorStop(1, PALETTE.night);
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);
    // Moon with halo, and a few stars.
    ctx.save();
    const halo = ctx.createRadialGradient(x + 158, y + 58, 6, x + 158, y + 58, 52);
    halo.addColorStop(0, 'rgba(244,233,200,0.55)');
    halo.addColorStop(1, 'rgba(244,233,200,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x + 96, y, 124, 120);
    ctx.restore();
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(x + 158, y + 58, 24, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#d9c9a0';
    dot(ctx, x + 150, y + 52, 5);
    dot(ctx, x + 166, y + 66, 4);
    ctx.fillStyle = '#dfe8ff';
    dot(ctx, x + 30, y + 40, 2);
    dot(ctx, x + 60, y + 90, 1.6);
    dot(ctx, x + 100, y + 30, 1.8);
    dot(ctx, x + 40, y + 150, 1.5);
    // Rain streaks on the glass.
    ctx.strokeStyle = PALETTE.rain;
    ctx.lineWidth = 1.6;
    for (const drop of rain) {
      ctx.globalAlpha = drop.a;
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 4, drop.y + drop.len);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Frame cross and sill.
    ctx.fillStyle = PALETTE.beam;
    ctx.fillRect(x + w / 2 - 5, y, 10, h);
    ctx.fillRect(x, y + h / 2 - 5, w, 10);
    ctx.fillStyle = PALETTE.beamDark;
    rr(ctx, x - 14, y + h, w + 28, 14, 4);
    ctx.fill();
  }

  function drawBookshelf(ctx) {
    const { x, y, width: w, height: h } = HOTSPOTS.bookshelf;
    ctx.fillStyle = PALETTE.beamDark;
    rr(ctx, x - 6, y - 6, w + 12, h + 12, 8);
    ctx.fill();
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(x, y, w, h);
    for (const book of books) {
      const shelfY = y + 14 + book.shelf * 92;
      ctx.fillStyle = book.color;
      ctx.fillRect(book.x, shelfY + 58 - book.h, book.w, book.h);
      ctx.fillStyle = 'rgba(255,235,180,0.5)';
      ctx.fillRect(book.x + 2, shelfY + 62 - book.h, book.w - 4, 3);
    }
    ctx.fillStyle = PALETTE.beam;
    for (let shelf = 0; shelf < 3; shelf += 1) ctx.fillRect(x, y + 66 + shelf * 92, w, 10);
    // A little potted plant and a rolled scroll on top.
    ctx.fillStyle = '#b06a2e';
    ctx.fillRect(x + 30, y - 26, 26, 22);
    ctx.fillStyle = '#4a6b3a';
    ctx.beginPath();
    ctx.arc(x + 43, y - 34, 12, 0, TAU);
    ctx.fill();
    ctx.fillStyle = PALETTE.miraApron;
    ctx.save();
    ctx.translate(x + 150, y - 14);
    ctx.rotate(0.12);
    ctx.fillRect(-34, -7, 68, 14);
    ctx.restore();
  }

  function drawRug(ctx, state, time) {
    // Soft shadow, then the woven rug with its border and pattern.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ellipse(ctx, 640, 566, 292, 50);
    ctx.fill();
    ctx.fillStyle = PALETTE.rug;
    ellipse(ctx, 640, 560, 280, 44);
    ctx.fill();
    ctx.strokeStyle = PALETTE.rugEdge;
    ctx.lineWidth = 4;
    ellipse(ctx, 640, 560, 268, 38);
    ctx.stroke();
    ctx.fillStyle = PALETTE.rugInner;
    ellipse(ctx, 640, 560, 200, 28);
    ctx.fill();
    ctx.strokeStyle = PALETTE.rugEdge;
    ctx.lineWidth = 2;
    ellipse(ctx, 640, 560, 120, 18);
    ctx.stroke();
    ctx.fillStyle = PALETTE.rugEdge;
    for (let i = 0; i < 5; i += 1) {
      const dx = -160 + i * 80;
      ctx.save();
      ctx.translate(640 + dx, 560);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-5, -5, 10, 10);
      ctx.restore();
    }
    // Fringe tufts at the rug's left and right tips.
    ctx.strokeStyle = '#e8dcc3';
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(362, 550 + i * 5);
      ctx.lineTo(350, 549 + i * 5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(918, 550 + i * 5);
      ctx.lineTo(930, 549 + i * 5);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // The glint: something shines under the rug until the key is found.
    if (!state.hasKey) {
      const pulse = 0.55 + 0.35 * Math.sin(time * 2.4);
      sparkle(ctx, 560, 556, 9, pulse);
      sparkle(ctx, 576, 570, 6, pulse * 0.8);
      sparkle(ctx, 544, 570, 5, pulse * 0.7);
    }
  }

  function drawChest(ctx, state) {
    const { x, y, width: w } = HOTSPOTS.chest;
    const baseY = 600;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ellipse(ctx, x + w / 2, baseY - 4, w / 2 + 8, 10);
    ctx.fill();
    if (state.chestOpen) {
      // Lid thrown back: standing open behind the chest, hinged at its back edge.
      ctx.save();
      ctx.translate(x + w / 2, y + 44);
      ctx.rotate(-0.08);
      ctx.fillStyle = PALETTE.chestDark;
      rr(ctx, -w / 2 + 2, -120, w - 4, 120, 10);
      ctx.fill();
      ctx.fillStyle = PALETTE.chestWood;
      rr(ctx, -w / 2 + 6, -116, w - 12, 112, 8);
      ctx.fill();
      ctx.restore();
      const glow = ctx.createRadialGradient(x + w / 2, y + 30, 4, x + w / 2, y + 30, 90);
      glow.addColorStop(0, 'rgba(255,200,110,0.8)');
      glow.addColorStop(1, 'rgba(255,200,110,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 40, y - 60, w + 80, 120);
    } else {
      // Closed lid with a brass lock.
      ctx.fillStyle = PALETTE.chestDark;
      rr(ctx, x, y + 10, w, 44, 16);
      ctx.fill();
      ctx.fillStyle = PALETTE.chestWood;
      rr(ctx, x + 4, y + 16, w - 8, 32, 12);
      ctx.fill();
    }
    // Body: planks, iron bands, brass lock.
    ctx.fillStyle = PALETTE.chestWood;
    rr(ctx, x, y + 44, w, 100, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + (w / 4) * i, y + 48);
      ctx.lineTo(x + (w / 4) * i, y + 140);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.iron;
    ctx.fillRect(x + 22, y + 44, 12, 100);
    ctx.fillRect(x + w - 34, y + 44, 12, 100);
    if (!state.chestOpen) {
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 66, 13, 0, TAU);
      ctx.fill();
      ctx.fillStyle = PALETTE.brassDark;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 66, 5, 0, TAU);
      ctx.fill();
      ctx.fillRect(x + w / 2 - 2, y + 66, 4, 12);
    } else {
      // The dark opening, with the matches box peeking out of it.
      ctx.fillStyle = '#241505';
      ctx.fillRect(x + 30, y + 46, w - 60, 16);
      ctx.fillStyle = '#8e2f32';
      rr(ctx, x + 66, y + 36, 64, 24, 3);
      ctx.fill();
      ctx.fillStyle = '#f7ead2';
      ctx.fillRect(x + 72, y + 41, 52, 12);
    }
  }

  function drawLantern(ctx, state, time) {
    const cx = 820;
    // Chain from the ceiling beam, below the title line.
    ctx.strokeStyle = PALETTE.iron;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, 76);
    ctx.lineTo(cx, 118);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(cx, 122, 7, 0, TAU);
    ctx.fill();
    const lit = state.lanternLit;
    if (lit) {
      const flicker = 0.85 + 0.15 * Math.sin(time * 7) * Math.sin(time * 3.1);
      const glow = ctx.createRadialGradient(cx, 180, 10, cx, 180, 300);
      glow.addColorStop(0, `rgba(255,190,90,${0.55 * flicker})`);
      glow.addColorStop(0.5, 'rgba(255,170,80,0.18)');
      glow.addColorStop(1, 'rgba(255,170,80,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(cx - 300, -120, 600, 600);
    }
    // Brass cap, glass body, base.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.moveTo(cx - 26, 138);
    ctx.lineTo(cx + 26, 138);
    ctx.lineTo(cx + 16, 126);
    ctx.lineTo(cx - 16, 126);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(cx - 30, 134, 60, 8);
    const glass = ctx.createLinearGradient(cx - 24, 142, cx + 24, 142);
    if (lit) {
      glass.addColorStop(0, '#ffdf8a');
      glass.addColorStop(0.5, '#fff3c4');
      glass.addColorStop(1, '#ffcf7a');
    } else {
      glass.addColorStop(0, '#2c3442');
      glass.addColorStop(0.5, '#3d4a5e');
      glass.addColorStop(1, '#232a38');
    }
    ctx.fillStyle = glass;
    rr(ctx, cx - 24, 142, 48, 62, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.strokeRect(cx - 24, 142, 48, 62);
    ctx.beginPath();
    ctx.moveTo(cx, 142);
    ctx.lineTo(cx, 204);
    ctx.stroke();
    if (lit) {
      // Flame.
      ctx.fillStyle = PALETTE.flame;
      ctx.beginPath();
      ctx.moveTo(cx, 156);
      ctx.quadraticCurveTo(cx + 11, 174, cx, 192);
      ctx.quadraticCurveTo(cx - 11, 174, cx, 156);
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.moveTo(cx, 168);
      ctx.quadraticCurveTo(cx + 6, 180, cx, 190);
      ctx.quadraticCurveTo(cx - 6, 180, cx, 168);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(cx - 30, 204, 60, 10);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(cx - 34, 214, 68, 6);
    // Shimmer ring when the lantern still needs lighting.
    if (!lit) {
      const pulse = 0.35 + 0.2 * Math.sin(time * 2.4);
      ctx.strokeStyle = `rgba(255,220,140,${pulse})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 8]);
      rr(ctx, cx - 40, 118, 80, 112, 14);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  function drawMira(ctx, state, time) {
    const bob = Math.sin(time * 1.4) * 2;
    const cx = 487;
    const top = 300 + bob;
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ellipse(ctx, cx, 562, 52, 10);
    ctx.fill();
    // Dress: a teal bell to the hem.
    ctx.fillStyle = PALETTE.miraDress;
    ctx.beginPath();
    ctx.moveTo(cx - 26, top + 62);
    ctx.quadraticCurveTo(cx - 52, top + 150, cx - 46, top + 232);
    ctx.lineTo(cx + 46, top + 232);
    ctx.quadraticCurveTo(cx + 52, top + 150, cx + 26, top + 62);
    ctx.closePath();
    ctx.fill();
    // Apron panel.
    ctx.fillStyle = PALETTE.miraApron;
    ctx.beginPath();
    ctx.moveTo(cx - 18, top + 78);
    ctx.lineTo(cx + 18, top + 78);
    ctx.lineTo(cx + 28, top + 210);
    ctx.lineTo(cx - 28, top + 210);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,50,20,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 18, top + 120);
    ctx.lineTo(cx + 18, top + 120);
    ctx.stroke();
    // Shawl over the shoulders.
    ctx.fillStyle = PALETTE.miraShawl;
    ctx.beginPath();
    ctx.moveTo(cx - 34, top + 66);
    ctx.quadraticCurveTo(cx, top + 44, cx + 34, top + 66);
    ctx.quadraticCurveTo(cx + 22, top + 92, cx, top + 92);
    ctx.quadraticCurveTo(cx - 22, top + 92, cx - 34, top + 66);
    ctx.closePath();
    ctx.fill();
    // Arms: sleeves down at her sides, hands just visible.
    ctx.strokeStyle = PALETTE.miraDress;
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 30, top + 72);
    ctx.quadraticCurveTo(cx - 40, top + 130, cx - 34, top + 168);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 30, top + 72);
    ctx.quadraticCurveTo(cx + 42, top + 128, cx + 38, top + 164);
    ctx.stroke();
    ctx.fillStyle = PALETTE.miraSkin;
    dot(ctx, cx - 34, top + 172, 7);
    dot(ctx, cx + 38, top + 168, 7);
    // Boots.
    ctx.fillStyle = '#4a2c14';
    rr(ctx, cx - 26, top + 232, 20, 18, 4);
    ctx.fill();
    rr(ctx, cx + 6, top + 232, 20, 18, 4);
    ctx.fill();
    // Head and auburn hair with a bun.
    ctx.fillStyle = PALETTE.miraSkin;
    ctx.beginPath();
    ctx.arc(cx, top + 26, 25, 0, TAU);
    ctx.fill();
    ctx.fillStyle = PALETTE.miraHair;
    ctx.beginPath();
    ctx.arc(cx, top + 18, 27, Math.PI * 0.95, Math.PI * 2.05);
    ctx.quadraticCurveTo(cx + 28, top + 8, cx + 24, top + 34);
    ctx.quadraticCurveTo(cx + 14, top + 12, cx, top + 10);
    ctx.quadraticCurveTo(cx - 14, top + 12, cx - 24, top + 34);
    ctx.quadraticCurveTo(cx - 28, top + 8, cx, top + 18);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, top - 6, 12, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#e8a34c';
    ctx.beginPath();
    ctx.arc(cx, top - 8, 4, 0, TAU);
    ctx.fill();
    // Face: eyes, blush, a small hopeful smile.
    ctx.fillStyle = '#2e2018';
    dot(ctx, cx - 9, top + 26, 2.6);
    dot(ctx, cx + 9, top + 26, 2.6);
    ctx.fillStyle = 'rgba(214,110,90,0.5)';
    dot(ctx, cx - 15, top + 35, 4);
    dot(ctx, cx + 15, top + 35, 4);
    ctx.strokeStyle = '#7a3b2e';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, top + 33, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  function drawCat(ctx, state, time) {
    const cx = 852;
    const cy = 566;
    const breathe = Math.sin(time * 1.1) * 1.5;
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ellipse(ctx, cx, cy + 12, 62, 9);
    ctx.fill();
    if (!state.catAwake) {
      // Curled up asleep on the rug.
      ctx.fillStyle = PALETTE.cat;
      ellipse(ctx, cx, cy, 58, 24 + breathe * 0.4);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx - 44, cy - 8, 20, 0, TAU);
      ctx.fill();
      // Ears, closed eyes, tail curled around.
      ctx.fillStyle = PALETTE.cat;
      ctx.beginPath();
      ctx.moveTo(cx - 58, cy - 20);
      ctx.lineTo(cx - 52, cy - 34);
      ctx.lineTo(cx - 44, cy - 22);
      ctx.closePath();
      ctx.moveTo(cx - 32, cy - 22);
      ctx.lineTo(cx - 28, cy - 36);
      ctx.lineTo(cx - 20, cy - 20);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#5f3a1c';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx - 50, cy - 6, 4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - 38, cy - 6, 4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.strokeStyle = PALETTE.catDark;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx + 30, cy + 8, 26, -0.4, 1.4);
      ctx.stroke();
      // Stripes on the back.
      ctx.strokeStyle = PALETTE.catDark;
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.moveTo(cx - 10 + i * 16, cy - 18);
        ctx.lineTo(cx - 8 + i * 16, cy - 6);
        ctx.stroke();
      }
    } else {
      // Awake: sitting up, eyes open, tail flicking.
      ctx.fillStyle = PALETTE.cat;
      ellipse(ctx, cx, cy - 2, 34, 30);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx - 6, cy - 34, 20, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy - 46);
      ctx.lineTo(cx - 20, cy - 62);
      ctx.lineTo(cx - 10, cy - 48);
      ctx.closePath();
      ctx.moveTo(cx - 2, cy - 50);
      ctx.lineTo(cx + 4, cy - 64);
      ctx.lineTo(cx + 12, cy - 48);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2e2018';
      dot(ctx, cx - 12, cy - 36, 2.8);
      dot(ctx, cx, cy - 36, 2.8);
      ctx.strokeStyle = PALETTE.catDark;
      ctx.lineWidth = 4;
      const flick = Math.sin(time * 3) * 8;
      ctx.beginPath();
      ctx.moveTo(cx + 30, cy + 10);
      ctx.quadraticCurveTo(cx + 58, cy + 6, cx + 62, cy - 12 + flick);
      ctx.stroke();
    }
  }

  function drawScene(ctx, state, time) {
    drawRoom(ctx, state, time);
    drawWindow(ctx);
    drawBookshelf(ctx);
    drawRug(ctx, state, time);
    drawChest(ctx, state);
    drawMira(ctx, state, time);
    drawCat(ctx, state, time);
    drawLantern(ctx, state, time);
    if (state.lanternLit) {
      // Fireflies drift in through the open window light.
      for (const f of fireflies) {
        const x = f.x + Math.sin(time * 0.7 + f.phase) * 14;
        const y = f.y + Math.cos(time * 0.5 + f.phase) * 10;
        const twinkle = 0.5 + 0.5 * Math.sin(time * 2 + f.phase * 3);
        ctx.save();
        ctx.globalAlpha = 0.35 + 0.55 * twinkle;
        ctx.fillStyle = '#ffe9a0';
        ctx.beginPath();
        ctx.arc(x, y, f.r, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 0.18 * twinkle;
        ctx.beginPath();
        ctx.arc(x, y, f.r * 3.4, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }
    // Dusk vignette: deep while the lantern is dark, soft once it burns.
    const vig = ctx.createRadialGradient(640, 300, 220, 640, 300, 760);
    vig.addColorStop(0, 'rgba(10,8,20,0)');
    vig.addColorStop(1, state.lanternLit ? 'rgba(10,8,20,0.12)' : 'rgba(10,8,20,0.42)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, FIELD.width, FIELD.sceneHeight);
    if (!state.lanternLit) {
      // A cool blue wash over the unlit room.
      ctx.fillStyle = 'rgba(40,60,120,0.10)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.sceneHeight);
    }
  }

  return { drawScene };
}
