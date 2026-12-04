// The star-chart minimap: the whole Ember Reach in one small panel, with the
// ship, the nav route and every world as a dot in its own colour. Visited worlds
// are solid, unvisited ones are hollow, the nav target is ringed.
import { WORLDS } from './system.js';
import { STAR, WORLD } from './config.js';

/** Draw the minimap inside the rectangle (x, y, w, h). */
export function drawMinimap(ctx, state, x, y, w, h) {
  const sx = w / WORLD.width;
  const sy = h / WORLD.height;
  ctx.save();
  ctx.fillStyle = 'rgba(7,10,24,0.85)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#2a3a66';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // The star.
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(x + STAR.x * sx, y + STAR.y * sy, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // The nav route, if one is set.
  if (state.route && state.route.targetId) {
    const t = WORLDS.find((w) => w.id === state.route.targetId);
    if (t) {
      ctx.strokeStyle = '#7fd4ff';
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(x + state.ship.x * sx, y + state.ship.y * sy);
      ctx.lineTo(x + t.x * sx, y + t.y * sy);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  for (const world of WORLDS) {
    const px = x + world.x * sx;
    const py = y + world.y * sy;
    const visited = state.visited[world.id];
    ctx.fillStyle = visited ? world.light : 'rgba(10,14,30,0.9)';
    ctx.strokeStyle = world.light;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(px, py, visited ? 4 : 3, 0, Math.PI * 2);
    if (visited) ctx.fill(); else ctx.stroke();
    if (state.route && state.route.targetId === world.id) {
      ctx.strokeStyle = '#f2c94c';
      ctx.beginPath();
      ctx.arc(px, py, 7, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // The ship: a small white triangle pointing along its nose.
  ctx.save();
  ctx.translate(x + state.ship.x * sx, y + state.ship.y * sy);
  ctx.rotate(state.ship.angle + Math.PI / 2);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(4.5, 5);
  ctx.lineTo(-4.5, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.restore();
}
