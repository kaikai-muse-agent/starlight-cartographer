// The frame: deep space, the star Ember, ten signed worlds, the ship with its
// thrust flame and drift trail, the route line, and the HUD — fuel and time on
// the top bar, cargo and the star chart on the right, the discovery log along
// the bottom, and the scan panel whenever an instrument is answering. Every
// number on screen is read from the game state, never typed in.
import { VIEW, WORLD, STAR, PALETTE, FONT, FONT_MONO } from './config.js';
import { WORLDS, RESOURCES, legCost } from './system.js';
import { drawWorld } from './planets.js';
import { drawMinimap } from './minimap.js';
import { createRandom } from './random.js';

const STARS = (() => {
  const rng = createRandom(20261204);
  const list = [];
  for (let i = 0; i < 420; i += 1) {
    list.push({ x: rng.range(0, WORLD.width), y: rng.range(0, WORLD.height), r: rng.range(0.6, 1.9), a: rng.range(0.3, 1) });
  }
  return list;
})();

const NEBULAE = [
  { x: 900, y: 2600, r: 900, color: 'rgba(58,31,77,0.5)' },
  { x: 4800, y: 1500, r: 800, color: 'rgba(28,42,85,0.5)' },
  { x: 3200, y: 3600, r: 700, color: 'rgba(20,60,80,0.45)' },
];

export function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.fillStyle = `rgba(14,20,40,${alpha})`;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

export function bar(ctx, x, y, w, h, frac, color, bg = 'rgba(255,255,255,0.12)') {
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

export function text(ctx, str, x, y, size = 14, color = PALETTE.text, font = FONT, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function drawBackground(ctx, cam) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#070a18');
  g.addColorStop(1, '#0b1026');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  for (const n of NEBULAE) {
    const sx = n.x - cam.x;
    const sy = n.y - cam.y;
    if (sx < -n.r || sx > VIEW.width + n.r || sy < -n.r || sy > VIEW.height + n.r) continue;
    const rg = ctx.createRadialGradient(sx, sy, 0, sx, sy, n.r);
    rg.addColorStop(0, n.color);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(sx - n.r, sy - n.r, n.r * 2, n.r * 2);
  }
  ctx.fillStyle = '#ffffff';
  for (const s of STARS) {
    const sx = s.x - cam.x;
    const sy = s.y - cam.y;
    if (sx < 0 || sx > VIEW.width || sy < 0 || sy > VIEW.height) continue;
    ctx.globalAlpha = s.a;
    ctx.fillRect(sx, sy, s.r, s.r);
  }
  ctx.globalAlpha = 1;
}

function drawStar(ctx, cam, time) {
  const sx = STAR.x - cam.x;
  const sy = STAR.y - cam.y;
  if (sx < -400 || sx > VIEW.width + 400 || sy < -400 || sy > VIEW.height + 400) return;
  const pulse = 1 + Math.sin(time * 0.8) * 0.03;
  const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, STAR.radius * 2.4 * pulse);
  g.addColorStop(0, 'rgba(255,200,110,0.9)');
  g.addColorStop(0.25, 'rgba(255,160,60,0.35)');
  g.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = g;
  ctx.fillRect(sx - STAR.radius * 2.4, sy - STAR.radius * 2.4, STAR.radius * 4.8, STAR.radius * 4.8);
  ctx.fillStyle = '#ffd27f';
  ctx.beginPath();
  ctx.arc(sx, sy, STAR.radius * 0.62 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3d0';
  ctx.beginPath();
  ctx.arc(sx, sy, STAR.radius * 0.45, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'EMBER', sx, sy - STAR.radius - 12, 12, PALETTE.muted, FONT_MONO, 'center');
}

function drawShip(ctx, ship, cam, time) {
  const sx = ship.x - cam.x;
  const sy = ship.y - cam.y;
  // Drift trail: the last positions, fading.
  if (ship.trail && ship.trail.length > 1) {
    ctx.strokeStyle = 'rgba(127,212,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < ship.trail.length; i += 1) {
      const p = ship.trail[i];
      const px = p.x - cam.x;
      const py = p.y - cam.y;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(ship.angle + Math.PI / 2);
  // Engine flame, flickering while thrusting.
  if (ship.thrusting > 0) {
    const flick = 16 + Math.sin(time * 40) * 5 + Math.sin(time * 97) * 3;
    const fg = ctx.createLinearGradient(0, 10, 0, 10 + flick + 14);
    fg.addColorStop(0, 'rgba(255,220,140,0.95)');
    fg.addColorStop(0.5, 'rgba(255,140,60,0.7)');
    fg.addColorStop(1, 'rgba(255,90,40,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-6, 10);
    ctx.lineTo(0, 10 + flick + 14);
    ctx.lineTo(6, 10);
    ctx.closePath();
    ctx.fill();
  }
  // Asymmetric hull: a dart with an offset cockpit and a port-side survey boom.
  ctx.fillStyle = PALETTE.ship;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(7, -4);
  ctx.lineTo(12, 8);
  ctx.lineTo(5, 12);
  ctx.lineTo(-5, 12);
  ctx.lineTo(-12, 8);
  ctx.lineTo(-7, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.shipTrim;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(4, -6);
  ctx.lineTo(-4, -6);
  ctx.closePath();
  ctx.fill();
  // Survey boom on the port side with a blinking beacon.
  ctx.strokeStyle = '#7fd4ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, 8);
  ctx.lineTo(-20, 14);
  ctx.stroke();
  ctx.fillStyle = Math.sin(time * 6) > 0 ? '#ff5d5d' : '#7a2020';
  ctx.beginPath();
  ctx.arc(-20, 14, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Cockpit glass.
  ctx.fillStyle = '#1d3a52';
  ctx.beginPath();
  ctx.ellipse(0, -8, 3.4, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (ship.landed) {
    text(ctx, 'LANDED', sx, sy - 30, 11, PALETTE.good, FONT_MONO, 'center');
  }
}

/** The top bar: game name, mission clock, fuel and hull. */
function drawTopBar(ctx, state) {
  panel(ctx, 0, 0, VIEW.width, 46, 0.92);
  text(ctx, 'STARLIGHT CARTOGRAPHER', 14, 29, 17, PALETTE.text, FONT, 'left');
  text(ctx, 'RV STARLING  ·  THE EMBER REACH', 268, 29, 12, PALETTE.muted, FONT_MONO, 'left');
  const clock = `SOL ${state.clock.sol}  ${String(state.clock.hour).padStart(2, '0')}:${String(state.clock.minute).padStart(2, '0')} / SOL 30`;
  text(ctx, clock, 640, 29, 14, PALETTE.text, FONT_MONO, 'center');
  const fuelColor = state.fuel < 20 ? PALETTE.fuelLow : PALETTE.fuel;
  text(ctx, 'FUEL', 830, 29, 12, PALETTE.muted, FONT_MONO, 'left');
  bar(ctx, 872, 18, 150, 14, state.fuel / state.stats.fuelMax, fuelColor);
  text(ctx, `${Math.round(state.fuel)}/${state.stats.fuelMax}`, 1030, 29, 12, PALETTE.text, FONT_MONO, 'left');
  text(ctx, 'HULL', 1108, 29, 12, PALETTE.muted, FONT_MONO, 'left');
  bar(ctx, 1150, 18, 80, 14, state.hull / 100, PALETTE.hull);
  text(ctx, `${Math.round(state.hull)}`, 1238, 29, 12, PALETTE.text, FONT_MONO, 'left');
}

/** The right rail: cargo, the star chart, and the current objective. */
function drawRightRail(ctx, state) {
  panel(ctx, 1004, 56, 268, 656, 0.9);
  text(ctx, 'CARGO', 1018, 80, 13, PALETTE.gold, FONT_MONO, 'left');
  text(ctx, `${state.cargoUsed}/${state.cargo.capacity} u`, 1258, 80, 12, PALETTE.muted, FONT_MONO, 'right');
  let y = 102;
  for (const r of RESOURCES) {
    const n = state.cargo.amounts[r.id];
    ctx.fillStyle = r.color;
    ctx.fillRect(1018, y - 9, 9, 9);
    text(ctx, r.name, 1034, y, 12, PALETTE.text, FONT, 'left');
    text(ctx, String(n), 1258, y, 12, n > 0 ? PALETTE.text : PALETTE.dim, FONT_MONO, 'right');
    y += 21;
  }
  text(ctx, 'STAR CHART', 1018, y + 14, 13, PALETTE.gold, FONT_MONO, 'left');
  drawMinimap(ctx, state, 1014, y + 24, 248, 156);
  const oy = y + 24 + 156 + 18;
  text(ctx, 'OBJECTIVE', 1018, oy, 13, PALETTE.gold, FONT_MONO, 'left');
  const lines = wrapText(state.objective, 30);
  lines.slice(0, 3).forEach((line, i) => text(ctx, line, 1018, oy + 20 + i * 17, 12, PALETTE.text, FONT, 'left'));
  const dy = oy + 20 + Math.min(3, lines.length) * 17 + 12;
  text(ctx, `DISCOVERIES ${state.foundCount}/14`, 1018, dy, 12, PALETTE.accent, FONT_MONO, 'left');
  text(ctx, `WORLDS ${state.visitedCount}/10`, 1018, dy + 18, 12, PALETTE.accent, FONT_MONO, 'left');
  text(ctx, '1 scan  2 spectro  3 sample', 1018, dy + 44, 11, PALETTE.dim, FONT_MONO, 'left');
  text(ctx, 'L log  U upgrades  T atlas', 1018, dy + 61, 11, PALETTE.dim, FONT_MONO, 'left');
  text(ctx, 'Space brake  ·  M mute', 1018, dy + 78, 11, PALETTE.dim, FONT_MONO, 'left');
}

export function wrapText(str, maxChars) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > maxChars && line) {
      lines.push(line);
      line = w;
    } else {
      line = (line + ' ' + w).trim();
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** The discovery log strip along the bottom: the three newest entries. */
function drawLogStrip(ctx, state) {
  panel(ctx, 12, 596, 560, 112, 0.9);
  text(ctx, `EXPEDITION LOG — ${state.log.length} ENTRIES`, 24, 618, 12, PALETTE.gold, FONT_MONO, 'left');
  const last = state.log.slice(-3);
  last.forEach((e, i) => {
    const y = 640 + i * 22;
    text(ctx, `S${e.sol} ${String(e.hour).padStart(2, '0')}:00`, 24, y, 11, PALETTE.muted, FONT_MONO, 'left');
    text(ctx, `[${e.tag}]`, 108, y, 11, e.tag === 'FIND' ? PALETTE.good : PALETTE.accent, FONT_MONO, 'left');
    text(ctx, e.text.length > 62 ? e.text.slice(0, 62) + '…' : e.text, 168, y, 12, PALETTE.text, FONT, 'left');
  });
}

/** The scan panel: waveform, signal strength and the concluded reading. */
function drawScanPanel(ctx, state) {
  const scan = state.scan;
  panel(ctx, 584, 560, 408, 148, 0.92);
  const name = { scanner: 'LONG-RANGE SCAN', spectro: 'SPECTROMETER', sampler: 'SURFACE SAMPLER', probe: 'DEEP PROBE', gravimeter: 'GRAVIMETER' }[scan.active ?? scan.lastKind] ?? 'SCAN';
  const target = (scan.active || scan.result) && scan.targetId ? (WORLDS.find((w) => w.id === scan.targetId) ?? null) : null;
  const titleLine = target ? `${name} — ${target.name.toUpperCase()}` : name;
  text(ctx, titleLine, 598, 582, 12, PALETTE.gold, FONT_MONO, 'left');
  if (scan.active) {
    text(ctx, `SIGNAL ${(scan.signal * 100).toFixed(0)}%`, 978, 582, 12, PALETTE.accent, FONT_MONO, 'right');
    // Waveform.
    ctx.strokeStyle = '#7fd4ff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const w = scan.wave;
    for (let i = 0; i < w.length; i += 1) {
      const px = 598 + (i / 120) * 380;
      const py = 630 - w[i] * 26;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath(); ctx.moveTo(598, 630); ctx.lineTo(978, 630); ctx.stroke();
    bar(ctx, 598, 668, 380, 10, scan.progress, PALETTE.accent);
    text(ctx, `SWEEP ${Math.round(scan.progress * 100)}%`, 598, 700, 11, PALETTE.muted, FONT_MONO, 'left');
  } else if (scan.result) {
    const r = scan.result;
    if (r.kind === 'scanner') {
      const best = [...r.rows].sort((a, b) => b.signal - a.signal)[0];
      text(ctx, `STRONGEST SIGNAL: ${best.name.toUpperCase()} ${(best.signal * 100).toFixed(0)}% — ${best.fuel} FUEL, ${best.hours} H`, 598, 606, 12, PALETTE.text, FONT, 'left');
      r.rows.slice(0, 3).forEach((row, i) => {
        text(ctx, `${row.name} — ${row.dist} u · ${row.fuel} fuel · ${row.hours} h · sig ${(row.signal * 100).toFixed(0)}%`, 598, 630 + i * 18, 12, PALETTE.muted, FONT_MONO, 'left');
      });
    } else if (r.kind === 'spectro') {
      text(ctx, `${r.name.toUpperCase()} — ${r.note}`, 598, 606, 12, PALETTE.text, FONT, 'left');
      r.composition.forEach((c, i) => {
        text(ctx, `${c.resource} ${c.pct}%`, 598, 630 + i * 18, 12, PALETTE.text, FONT_MONO, 'left');
        bar(ctx, 760, 620 + i * 18, 218, 8, c.pct / 100, PALETTE.accent);
      });
    } else if (r.kind === 'sampler') {
      text(ctx, `${r.name.toUpperCase()} — ${r.resourceName} ready to drill.`, 598, 606, 12, PALETTE.text, FONT, 'left');
      text(ctx, 'Hold 3 to run the sampler.', 598, 630, 12, PALETTE.muted, FONT, 'left');
    } else {
      text(ctx, `${r.name.toUpperCase()} — ${r.note}`, 598, 606, 12, PALETTE.text, FONT, 'left');
    }
  } else {
    text(ctx, 'No scan running. Press 1 to sweep, 2 near a world to read it.', 598, 606, 12, PALETTE.muted, FONT, 'left');
  }
}

/** Route line from the ship to the nav target, with the leg's fuel and time. */
function drawRoute(ctx, state, cam) {
  if (!state.route || !state.route.targetId) return;
  const t = WORLDS.find((w) => w.id === state.route.targetId);
  if (!t) return;
  const sx = state.ship.x - cam.x;
  const sy = state.ship.y - cam.y;
  const tx = t.x - cam.x;
  const ty = t.y - cam.y;
  ctx.strokeStyle = 'rgba(127,212,255,0.7)';
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(tx, ty);
  ctx.stroke();
  ctx.setLineDash([]);
  const leg = legCost(state.ship.x, state.ship.y, t.x, t.y);
  // Keep the leg label inside the main view, clear of the right rail.
  const mx = Math.max(120, Math.min(860, (sx + tx) / 2));
  const my = Math.max(90, Math.min(540, (sy + ty) / 2));
  panel(ctx, mx - 92, my - 34, 184, 26, 0.9);
  text(ctx, `${t.name} — ${leg.fuel} FUEL · ${leg.hours} H`, mx, my - 16, 11, PALETTE.accent, FONT_MONO, 'center');
}

/** Floating gain text: "+12 Xenocrystal" rising off the ship. */
function drawFloaters(ctx, state, cam) {
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, f.life);
    text(ctx, f.text, f.x - cam.x, f.y - cam.y, 15, f.color ?? PALETTE.good, FONT, 'center');
  }
  ctx.globalAlpha = 1;
}

/** The one-line message under the top bar, and the adrift warning. */
function drawMessage(ctx, state) {
  if (state.message) {
    text(ctx, state.message, 640, 72, 14, PALETTE.gold, FONT, 'center');
  }
  if (state.ship.adrift) {
    panel(ctx, 390, 88, 500, 44, 0.95);
    text(ctx, 'ADRIFT — FUEL EMPTY. Press R for rescue tow (2 sols, 8 Helion-3).', 640, 115, 14, PALETTE.danger, FONT, 'center');
  }
}

/** Draw the whole play scene: space, worlds, ship, HUD. */
export function drawGame(ctx, state, time) {
  const cam = state.camera;
  drawBackground(ctx, cam);
  drawStar(ctx, cam, time);
  for (const w of WORLDS) {
    const sx = w.x - cam.x;
    const sy = w.y - cam.y;
    const r = w.radius * state.zoom;
    if (sx < -r - 80 || sx > VIEW.width + r + 80 || sy < -r - 80 || sy > VIEW.height + r + 80) continue;
    drawWorld(ctx, w, sx, sy, r, time);
    text(ctx, w.name.toUpperCase(), sx, sy + r + 16, 12, state.visited[w.id] ? PALETTE.text : PALETTE.muted, FONT_MONO, 'center');
    if (state.route && state.route.targetId === w.id) {
      ctx.strokeStyle = '#f2c94c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy, r + 10, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  drawRoute(ctx, state, cam);
  drawShip(ctx, state.ship, cam, time);
  drawFloaters(ctx, state, cam);
  drawTopBar(ctx, state);
  drawRightRail(ctx, state);
  drawLogStrip(ctx, state);
  drawScanPanel(ctx, state);
  drawMessage(ctx, state);
}
