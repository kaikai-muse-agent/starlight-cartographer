// The overlay screens: title, expedition log, upgrades, the full atlas, the
// event choice, and the end-of-expedition debrief. Each one is drawn over the
// live scene, and each one shows numbers read from the same state the HUD reads.
import { VIEW, PALETTE, FONT, FONT_MONO } from './config.js';
import { WORLDS, RESOURCES, UPGRADES, INSTRUMENTS, DISCOVERIES } from './system.js';
import { panel, text, bar, wrapText } from './render.js';
import { levelCost } from './upgrades.js';
import { cargoUsed } from './resources.js';

function dim(ctx) {
  ctx.fillStyle = 'rgba(4,6,16,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function title(ctx, str, y, size = 34) {
  text(ctx, str, 640, y, size, PALETTE.text, FONT, 'center');
}

/** The title screen: name, counts, and how to fly. */
export function drawTitle(ctx, state) {
  dim(ctx);
  text(ctx, 'STARLIGHT CARTOGRAPHER', 640, 170, 44, PALETTE.text, FONT, 'center');
  text(ctx, '10 WORLDS · 7 RESOURCES · 5 INSTRUMENTS · 14 DISCOVERIES · 10 UPGRADES · 18 LOG ENTRIES', 640, 212, 13, PALETTE.gold, FONT_MONO, 'center');
  text(ctx, 'You are the cartographer of the Ember Reach. Ten worlds, one small ship,', 640, 268, 16, PALETTE.text, FONT, 'center');
  text(ctx, 'thirty sols of fuel and time. Map them all — and bring the atlas home.', 640, 292, 16, PALETTE.text, FONT, 'center');
  const lines = [
    'W / ↑  thrust      A D / ← →  turn      SPACE  retro-burn',
    '1  long-range scan      2  spectrometer      3  surface sampler',
    'Click a world to set your route — every leg shows its fuel and time.',
    'L  log      U  upgrades      T  atlas      P  pause      M  mute',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 360 + i * 28, 14, PALETTE.muted, FONT, 'center'));
  text(ctx, 'PRESS ENTER OR CLICK TO LAUNCH', 640, 540, 16, PALETTE.accent, FONT_MONO, 'center');
  text(ctx, 'Fuel is real. Time is real. The Reach does not wait.', 640, 576, 13, PALETTE.dim, FONT, 'center');
}

/** The full expedition log: every entry, newest first. */
export function drawLogScreen(ctx, state) {
  dim(ctx);
  panel(ctx, 190, 60, 900, 600, 0.96);
  title(ctx, `EXPEDITION LOG — ${state.log.length} ENTRIES`, 108, 24);
  text(ctx, 'L / ESC to return to flight', 640, 138, 12, PALETTE.muted, FONT_MONO, 'center');
  const entries = [...state.log].reverse().slice(0, 20);
  entries.forEach((e, i) => {
    const y = 172 + i * 24;
    text(ctx, `SOL ${e.sol} ${String(e.hour).padStart(2, '0')}:00`, 220, y, 12, PALETTE.muted, FONT_MONO, 'left');
    text(ctx, `[${e.tag}]`, 330, y, 12, e.tag === 'FIND' ? PALETTE.good : PALETTE.accent, FONT_MONO, 'left');
    text(ctx, e.text.length > 88 ? e.text.slice(0, 88) + '…' : e.text, 410, y, 13, PALETTE.text, FONT, 'left');
  });
}

/** The upgrade bay: all ten upgrades, levels, costs and effects. */
export function drawUpgrades(ctx, state) {
  dim(ctx);
  panel(ctx, 140, 50, 1000, 620, 0.96);
  title(ctx, 'UPGRADE BAY — THE ANVIL FITTINGS', 96, 24);
  text(ctx, 'Click an upgrade to buy its next level. Costs are paid from cargo.', 640, 126, 12, PALETTE.muted, FONT_MONO, 'center');
  let y = 158;
  UPGRADES.forEach((u, i) => {
    const level = state.upgradesOwned[u.id];
    const cost = level >= u.max ? [] : levelCost(u.id, level + 1);
    const afford = level < u.max && cost.every((c) => state.cargo.amounts[c.r] >= c.n);
    const rowY = y + i * 48;
    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.fillRect(160, rowY - 18, 960, 44);
    }
    text(ctx, `${i + 1}. ${u.name}`, 176, rowY + 4, 15, PALETTE.text, FONT, 'left');
    text(ctx, u.blurb, 176, rowY + 22, 12, PALETTE.muted, FONT, 'left');
    // Level pips.
    for (let p = 0; p < u.max; p += 1) {
      ctx.fillStyle = p < level ? PALETTE.gold : 'rgba(255,255,255,0.15)';
      ctx.fillRect(700 + p * 22, rowY - 8, 16, 10);
    }
    if (level >= u.max) {
      text(ctx, 'MAXED', 1060, rowY + 4, 13, PALETTE.good, FONT_MONO, 'right');
    } else {
      const costStr = cost.map((c) => `${c.n} ${(RESOURCES.find((r) => r.id === c.r) ?? {}).name ?? c.r}`).join(' + ');
      text(ctx, costStr, 1060, rowY + 4, 12, afford ? PALETTE.text : PALETTE.danger, FONT_MONO, 'right');
    }
  });
  text(ctx, 'U / ESC to return to flight', 640, 650, 12, PALETTE.muted, FONT_MONO, 'center');
}

/** The full atlas: every world, its signature, its resource, its discovery. */
export function drawAtlas(ctx, state) {
  dim(ctx);
  panel(ctx, 90, 46, 1100, 628, 0.96);
  title(ctx, 'ATLAS OF THE EMBER REACH', 92, 26);
  text(ctx, `${state.visitedCount}/10 WORLDS VISITED   ·   ${state.foundCount}/14 DISCOVERIES   ·   LOG ${state.log.length} ENTRIES`, 640, 126, 13, PALETTE.gold, FONT_MONO, 'center');
  let y = 160;
  WORLDS.forEach((w) => {
    const d = DISCOVERIES.find((x) => x.world === w.id);
    const found = d ? !!state.found[d.id] : false;
    ctx.fillStyle = w.light;
    ctx.beginPath();
    ctx.arc(140, y - 4, 9, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, w.name, 164, y, 15, PALETTE.text, FONT, 'left');
    text(ctx, w.signature, 330, y, 12, PALETTE.muted, FONT_MONO, 'left');
    text(ctx, w.resourceName, 480, y, 12, PALETTE.accent, FONT_MONO, 'left');
    text(ctx, state.visited[w.id] ? 'VISITED' : 'UNCHARTED', 620, y, 12, state.visited[w.id] ? PALETTE.good : PALETTE.dim, FONT_MONO, 'left');
    if (d) text(ctx, found ? `✓ ${d.name}` : `? ${d.name}`, 760, y, 12, found ? PALETTE.good : PALETTE.dim, FONT, 'left');
    text(ctx, w.blurb, 164, y + 18, 11, PALETTE.dim, FONT, 'left');
    y += 44;
  });
  // The three deep-space discoveries.
  text(ctx, 'DEEP SPACE', 164, y + 6, 12, PALETTE.gold, FONT_MONO, 'left');
  DISCOVERIES.filter((d) => !d.world).forEach((d, i) => {
    const found = !!state.found[d.id];
    text(ctx, found ? `✓ ${d.name}` : `? ${d.name}`, 164 + i * 260, y + 30, 12, found ? PALETTE.good : PALETTE.dim, FONT, 'left');
  });
  text(ctx, 'T / ESC to return to flight', 640, 650, 12, PALETTE.muted, FONT_MONO, 'center');
}

/** A random event: the situation and its two choices. */
export function drawEvent(ctx, state) {
  const ev = state.event;
  if (!ev) return;
  dim(ctx);
  panel(ctx, 290, 180, 700, 320, 0.97);
  text(ctx, ev.name.toUpperCase(), 640, 232, 26, PALETTE.gold, FONT, 'center');
  wrapText(ev.text, 62).forEach((line, i) => text(ctx, line, 640, 276 + i * 22, 14, PALETTE.text, FONT, 'center'));
  ev.choices.forEach((c, i) => {
    const y = 360 + i * 56;
    panel(ctx, 330, y, 620, 44, 0.95);
    text(ctx, `${i + 1}. ${c.label}`, 350, y + 19, 14, PALETTE.text, FONT, 'left');
    text(ctx, c.cost, 930, y + 19, 12, PALETTE.muted, FONT_MONO, 'right');
  });
  text(ctx, 'Press 1 or 2 to choose.', 640, 490, 12, PALETTE.muted, FONT_MONO, 'center');
}

/** The end-of-expedition debrief: what the atlas holds and what it is worth. */
export function drawDebrief(ctx, state) {
  dim(ctx);
  panel(ctx, 240, 90, 800, 540, 0.97);
  title(ctx, state.foundCount >= 14 ? 'THE ATLAS IS COMPLETE' : 'EXPEDITION COMPLETE', 150, 30);
  text(ctx, state.foundCount >= 14
    ? 'Fourteen discoveries. The Reach finally has a map, and it has your name on it.'
    : `Sol 30. The expedition window closes with ${state.foundCount} of 14 discoveries charted.`, 640, 196, 14, PALETTE.text, FONT, 'center');
  const rows = [
    ['Worlds visited', `${state.visitedCount} / 10`],
    ['Discoveries', `${state.foundCount} / 14`],
    ['Samples taken', `${state.samples}`],
    ['Log entries', `${state.log.length}`],
    ['Cargo aboard', `${cargoUsed(state.cargo)} units`],
    ['Fuel left', `${Math.round(state.fuel)}`],
  ];
  rows.forEach((row, i) => {
    const y = 250 + i * 34;
    text(ctx, row[0], 340, y, 15, PALETTE.muted, FONT, 'left');
    text(ctx, row[1], 940, y, 15, PALETTE.text, FONT_MONO, 'right');
  });
  const score = state.visitedCount * 10 + state.foundCount * 25 + state.samples * 5;
  text(ctx, `EXPEDITION SCORE  ${score}`, 640, 480, 18, PALETTE.gold, FONT_MONO, 'center');
  text(ctx, 'ENTER — fly again', 640, 540, 14, PALETTE.accent, FONT_MONO, 'center');
}

/** The pause veil. */
export function drawPaused(ctx) {
  dim(ctx);
  text(ctx, 'PAUSED', 640, 340, 40, PALETTE.text, FONT, 'center');
  text(ctx, 'P / ESC to resume', 640, 384, 14, PALETTE.muted, FONT_MONO, 'center');
}

/** The lost-in-the-dark ending, when rescue is impossible. */
export function drawGameOver(ctx, state) {
  dim(ctx);
  text(ctx, 'LOST IN THE DARK', 640, 300, 40, PALETTE.danger, FONT, 'center');
  text(ctx, 'The tank is dry, the beacon is dead, and the Reach keeps its silence.', 640, 350, 15, PALETTE.text, FONT, 'center');
  text(ctx, `${state.foundCount} discoveries charted before the end.`, 640, 384, 14, PALETTE.muted, FONT, 'center');
  text(ctx, 'ENTER — try the Reach again', 640, 440, 14, PALETTE.accent, FONT_MONO, 'center');
}
