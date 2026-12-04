// One visual signature per world, drawn procedurally from the world's own seed
// so the same world always looks the same. No two worlds share a signature: a
// ringed giant, a double-moon world, a lava-cracked crust, ice caps, a storm eye,
// crystal spires, a twilight terminator, a dead ark, a glowing sea, a foundry rock.
import { createRandom } from './random.js';

/** A stable seed from a world id, so its cracks and spires never move. */
function seedOf(id) {
  let h = 7;
  for (let i = 0; i < id.length; i += 1) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h;
}

function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function shade(ctx, x, y, r, dark) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, 'rgba(255,255,255,0.22)');
  g.addColorStop(0.55, 'rgba(0,0,0,0)');
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** Draw one world at screen position (x, y) with radius r, animated by `time`. */
export function drawWorld(ctx, world, x, y, r, time) {
  const rng = createRandom(seedOf(world.id));
  disc(ctx, x, y, r, world.base);
  switch (world.signature) {
    case 'rings': {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.42);
      ctx.strokeStyle = world.light;
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = r * 0.1;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.9, r * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = r * 0.06;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.55, r * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 1;
      // The near half of the ring passes in front of the disc.
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.42);
      ctx.strokeStyle = world.light;
      ctx.globalAlpha = 0.9;
      ctx.lineWidth = r * 0.1;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.9, r * 0.42, 0, 0, Math.PI); ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 1;
      // Shepherd moons on the ring.
      disc(ctx, x + r * 1.5, y - r * 0.55, r * 0.09, '#e8e2d2');
      disc(ctx, x - r * 1.35, y + r * 0.5, r * 0.07, '#cfc8b8');
      break;
    }
    case 'twin-moons': {
      const a1 = time * 0.12;
      const a2 = time * 0.09 + 2.4;
      disc(ctx, x + Math.cos(a1) * r * 1.7, y + Math.sin(a1) * r * 1.7, r * 0.16, '#c8d4de');
      disc(ctx, x + Math.cos(a2) * r * 2.1, y + Math.sin(a2) * r * 2.1, r * 0.11, '#9fb4c4');
      ctx.strokeStyle = 'rgba(159,208,232,0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x, y, r * 1.7, 0, Math.PI * 2); ctx.stroke();
      // Shallow crystal seas.
      ctx.fillStyle = world.light;
      ctx.globalAlpha = 0.55;
      ctx.beginPath(); ctx.ellipse(x - r * 0.3, y + r * 0.25, r * 0.5, r * 0.22, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + r * 0.35, y - r * 0.3, r * 0.35, r * 0.16, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      break;
    }
    case 'lava': {
      // Glowing cracks: seeded polylines across the dark crust.
      ctx.strokeStyle = world.light;
      ctx.lineWidth = Math.max(1.5, r * 0.035);
      ctx.shadowColor = world.light;
      ctx.shadowBlur = r * 0.16;
      for (let i = 0; i < 7; i += 1) {
        let px = x + (rng.next() - 0.5) * r * 1.6;
        let py = y + (rng.next() - 0.5) * r * 1.6;
        ctx.beginPath();
        ctx.moveTo(px, py);
        for (let j = 0; j < 4; j += 1) {
          px += (rng.next() - 0.5) * r * 0.7;
          py += (rng.next() - 0.5) * r * 0.7;
          ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
      break;
    }
    case 'ice-caps': {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(x, y - r * 0.72, r * 0.72, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, y + r * 0.75, r * 0.6, r * 0.34, 0, 0, Math.PI * 2); ctx.fill();
      // Dark ocean band with a warm crack: the buried ocean.
      ctx.strokeStyle = '#ffd27f';
      ctx.lineWidth = Math.max(1.5, r * 0.03);
      ctx.beginPath();
      ctx.moveTo(x - r * 0.8, y + r * 0.1);
      ctx.quadraticCurveTo(x, y - r * 0.15, x + r * 0.8, y + r * 0.05);
      ctx.stroke();
      break;
    }
    case 'storm-eye': {
      // Spiral bands winding into a calm eye.
      ctx.strokeStyle = 'rgba(201,168,255,0.75)';
      ctx.lineWidth = Math.max(2, r * 0.07);
      for (let k = 0; k < 4; k += 1) {
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 1.7; a += 0.2) {
          const rr = r * (0.25 + k * 0.18 + a * 0.045);
          const px = x + Math.cos(a + k * 1.1 + time * 0.05) * rr;
          const py = y + Math.sin(a + k * 1.1 + time * 0.05) * rr * 0.85;
          if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      disc(ctx, x, y, r * 0.2, '#f2e8ff');
      disc(ctx, x, y, r * 0.1, '#8a5fd4');
      break;
    }
    case 'spires': {
      // Crystal spires: triangles catching the light.
      for (let i = 0; i < 9; i += 1) {
        const sx = x + (rng.next() - 0.5) * r * 1.7;
        const sy = y + (rng.next() - 0.5) * r * 1.2;
        const h = r * (0.25 + rng.next() * 0.45);
        const w = r * (0.1 + rng.next() * 0.12);
        ctx.fillStyle = rng.next() > 0.5 ? world.light : '#7fe8c8';
        ctx.beginPath();
        ctx.moveTo(sx - w, sy);
        ctx.lineTo(sx, sy - h);
        ctx.lineTo(sx + w, sy);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case 'terminator': {
      // Half the world burns, half freezes; the dusk line is where the ruins stand.
      const g = ctx.createLinearGradient(x - r, y, x + r, y);
      g.addColorStop(0, '#ff9d5c');
      g.addColorStop(0.48, '#8a6a9e');
      g.addColorStop(0.52, '#2c2140');
      g.addColorStop(1, '#120e1e');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#f2c94c';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, r * 0.98, -Math.PI / 2.4, Math.PI / 2.4); ctx.stroke();
      break;
    }
    case 'wreck': {
      // The dead ark: a broken spine of hull plates, a bent antenna, cold windows.
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.5 + Math.sin(time * 0.05) * 0.02);
      ctx.fillStyle = world.light;
      ctx.fillRect(-r * 1.3, -r * 0.22, r * 1.1, r * 0.44);
      ctx.fillStyle = world.dark;
      ctx.fillRect(-r * 0.2, -r * 0.3, r * 0.9, r * 0.6);
      ctx.fillStyle = '#3a3f4d';
      ctx.fillRect(r * 0.7, -r * 0.12, r * 0.7, r * 0.24);
      ctx.strokeStyle = world.light;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -r * 0.3); ctx.lineTo(r * 0.3, -r * 1.1); ctx.stroke();
      disc(ctx, r * 0.3, -r * 1.1, r * 0.07, '#ff5d5d');
      ctx.fillStyle = '#ffd27f';
      for (let i = 0; i < 5; i += 1) ctx.fillRect(-r * 1.1 + i * r * 0.2, -r * 0.08, r * 0.08, r * 0.1);
      ctx.restore();
      break;
    }
    case 'glow-sea': {
      // A living glow: pulsing bright patches on a dark ocean.
      const pulse = 0.55 + Math.sin(time * 1.4) * 0.2;
      ctx.fillStyle = world.light;
      ctx.globalAlpha = pulse;
      for (let i = 0; i < 6; i += 1) {
        const px = x + (rng.next() - 0.5) * r * 1.5;
        const py = y + (rng.next() - 0.5) * r * 1.5;
        ctx.beginPath(); ctx.ellipse(px, py, r * 0.22, r * 0.12, rng.next() * 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      break;
    }
    case 'foundry': {
      // A hollowed asteroid: cratered rock, lit foundry windows, a docking spar.
      ctx.fillStyle = world.dark;
      for (let i = 0; i < 7; i += 1) {
        disc(ctx, x + (rng.next() - 0.5) * r * 1.4, y + (rng.next() - 0.5) * r * 1.4, r * (0.12 + rng.next() * 0.16), 'rgba(0,0,0,0.35)');
      }
      ctx.fillStyle = '#ffd27f';
      for (let i = 0; i < 6; i += 1) ctx.fillRect(x + (rng.next() - 0.5) * r, y + (rng.next() - 0.5) * r, r * 0.1, r * 0.06);
      ctx.strokeStyle = world.light;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + r * 0.7, y); ctx.lineTo(x + r * 1.6, y - r * 0.2); ctx.stroke();
      disc(ctx, x + r * 1.6, y - r * 0.2, r * 0.1, '#ff5d5d');
      break;
    }
    default:
      break;
  }
  shade(ctx, x, y, r, 'rgba(2,4,12,0.55)');
  // A thin atmosphere rim so the world reads as a place, not a ball.
  ctx.strokeStyle = 'rgba(160,200,255,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y, r + 1, 0, Math.PI * 2); ctx.stroke();
}
