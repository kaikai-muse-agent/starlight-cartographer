// The survey ship: Newtonian flight on a fixed step. Thrust accelerates along the
// nose, drag is light so the ship keeps drifting after the engine cuts, and the
// retro-burn (Space) kills velocity at a fuel cost. Landing is a soft touch within
// a world's rim at low speed; a fast touch costs hull. Fuel 0 means adrift: no
// thrust, only the rescue beacon.
import { SHIP, WORLD } from './config.js';

/** A fresh ship, parked at the home berth above Veyl. */
export function createShip() {
  return {
    x: 1150, y: 1120, vx: 0, vy: 0, angle: -Math.PI / 2,
    thrusting: 0, landed: null, adrift: false,
  };
}

/**
 * Advance the ship one fixed step. `held` is the input bit set, `stats` carries
 * the upgrade-derived numbers (thrust, turn, brake, fuelBurn) and `fuel` is the
 * current tank; returns { fuelUsed, bounced, landed }.
 */
export function stepShip(ship, held, dt, stats, fuel) {
  const thrustOn = (held & 1) !== 0 && fuel > 0;
  const brakeOn = (held & 2) !== 0;
  let fuelUsed = 0;
  let bounced = false;
  let landed = null;

  if (thrustOn) {
    ship.vx += Math.cos(ship.angle) * stats.thrust * dt;
    ship.vy += Math.sin(ship.angle) * stats.thrust * dt;
    fuelUsed = stats.fuelBurn * dt;
    ship.thrusting = 1;
  } else {
    ship.thrusting = 0;
  }
  if ((held & 4) !== 0) ship.angle -= stats.turn * dt;
  if ((held & 8) !== 0) ship.angle += stats.turn * dt;
  if (brakeOn && fuel > 0) {
    const speed = Math.hypot(ship.vx, ship.vy);
    if (speed > 1) {
      const kill = Math.min(speed, stats.brake * 220 * dt);
      ship.vx -= (ship.vx / speed) * kill;
      ship.vy -= (ship.vy / speed) * kill;
      fuelUsed += stats.fuelBurn * 0.5 * dt;
    }
  }

  // Light drag: the ship remembers its velocity, so drift is real.
  const drag = Math.exp(-SHIP.damp * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > stats.maxSpeed) {
    ship.vx = (ship.vx / speed) * stats.maxSpeed;
    ship.vy = (ship.vy / speed) * stats.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  // The chart has edges: bounce softly, it costs a little speed, never a life.
  if (ship.x < 40) { ship.x = 40; ship.vx = Math.abs(ship.vx) * 0.5; bounced = true; }
  if (ship.x > WORLD.width - 40) { ship.x = WORLD.width - 40; ship.vx = -Math.abs(ship.vx) * 0.5; bounced = true; }
  if (ship.y < 40) { ship.y = 40; ship.vy = Math.abs(ship.vy) * 0.5; bounced = true; }
  if (ship.y > WORLD.height - 40) { ship.y = WORLD.height - 40; ship.vy = -Math.abs(ship.vy) * 0.5; bounced = true; }

  return { fuelUsed, bounced, landed };
}

/** Test a soft landing: within the rim and slow enough to set down. */
export function landingCheck(ship, world) {
  const d = Math.hypot(ship.x - world.x, ship.y - world.y);
  const speed = Math.hypot(ship.vx, ship.vy);
  if (d < world.radius + 26) {
    if (speed < 70) return 'landed';
    return 'hard';
  }
  return 'none';
}

/** Push the ship out of a world's body after a hard touch. */
export function bounceOff(ship, world) {
  const dx = ship.x - world.x;
  const dy = ship.y - world.y;
  const d = Math.hypot(dx, dy) || 1;
  const nx = dx / d;
  const ny = dy / d;
  ship.x = world.x + nx * (world.radius + 30);
  ship.y = world.y + ny * (world.radius + 30);
  const dot = ship.vx * nx + ship.vy * ny;
  if (dot < 0) {
    ship.vx -= 2 * dot * nx;
    ship.vy -= 2 * dot * ny;
    ship.vx *= 0.6;
    ship.vy *= 0.6;
  }
}
