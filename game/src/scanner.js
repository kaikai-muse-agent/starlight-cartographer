// The three shipped instruments plus the two unlockables. A scan is never instant:
// it sweeps, its waveform and signal strength answer as it runs, and only at the
// end does it conclude. Each instrument answers a different question — long-range
// says where things are, the spectrometer says what they are made of, the sampler
// says how much of it you can take.
import { SCAN } from './config.js';
import { WORLDS, legCost } from './system.js';

/** A fresh scan state: nothing running, nothing answered yet. */
export function createScanner() {
  return {
    active: null, // 'scanner' | 'spectro' | 'sampler' | 'probe' | 'gravimeter'
    targetId: null,
    progress: 0, // 0..1 while a sweep runs
    signal: 0, // 0..1, falls with distance
    wave: [], // the waveform history the panel draws
    result: null, // the concluded reading, once progress reaches 1
    known: {}, // worldId -> { scanned, spectro, sampled }
  };
}

/** Signal strength of a world at the ship's position: near is loud, far is faint. */
export function signalFor(shipX, shipY, world, range) {
  const d = Math.hypot(shipX - world.x, shipY - world.y);
  const clamped = Math.max(0, 1 - d / range);
  return Math.round(clamped * 100) / 100;
}

/** Start a long-range sweep: every world reports a distance and a signal. */
export function startLongRange(scan, ship, rangeBonus) {
  scan.active = 'scanner';
  scan.targetId = null;
  scan.progress = 0;
  scan.signal = 1;
  scan.wave = [];
  scan.result = null;
  scan.range = SCAN.longRange * rangeBonus;
  return scan;
}

/** Start a spectrometer sweep on one world, if it is in range. */
export function startSpectro(scan, ship, world, range) {
  if (!world) return 'no-target';
  const d = Math.hypot(ship.x - world.x, ship.y - world.y);
  if (d > range) return 'out-of-range';
  scan.active = 'spectro';
  scan.targetId = world.id;
  scan.progress = 0;
  scan.signal = signalFor(ship.x, ship.y, world, range);
  scan.wave = [];
  scan.result = null;
  return 'ok';
}

/** Start a surface sample. The ship must be landed on the world. */
export function startSampler(scan, ship, world) {
  if (!world) return 'no-target';
  if (!ship.landed || ship.landed !== world.id) return 'not-landed';
  scan.active = 'sampler';
  scan.targetId = world.id;
  scan.progress = 0;
  scan.signal = 1;
  scan.wave = [];
  scan.result = null;
  return 'ok';
}

/** Start the Deep Probe under ice or rock (Glaciem, Umbra). */
export function startProbe(scan, ship, world) {
  if (!world) return 'no-target';
  const d = Math.hypot(ship.x - world.x, ship.y - world.y);
  if (d > SCAN.probe) return 'out-of-range';
  scan.active = 'probe';
  scan.targetId = world.id;
  scan.progress = 0;
  scan.signal = signalFor(ship.x, ship.y, world, SCAN.probe);
  scan.wave = [];
  scan.result = null;
  return 'ok';
}

/** Start the Gravimeter on a heavy anomaly (Maelstrom, the wreck). */
export function startGravimeter(scan, ship, world) {
  if (!world) return 'no-target';
  const d = Math.hypot(ship.x - world.x, ship.y - world.y);
  if (d > SCAN.gravimeter) return 'out-of-range';
  scan.active = 'gravimeter';
  scan.targetId = world.id;
  scan.progress = 0;
  scan.signal = signalFor(ship.x, ship.y, world, SCAN.gravimeter);
  scan.wave = [];
  scan.result = null;
  return 'ok';
}

/**
 * Advance a running sweep one step. Returns 'done' with scan.result filled when
 * the sweep concludes, 'running' while it sweeps, or null when idle. The wave
 * history grows as the sweep runs, so the panel visibly answers.
 */
export function stepScan(scan, ship, dt, secondsPerSweep) {
  if (!scan.active) return null;
  scan.progress = Math.min(1, scan.progress + dt / secondsPerSweep);
  const t = scan.progress * Math.PI * 2;
  const amp = 0.25 + scan.signal * 0.75;
  const value = Math.sin(t * 3) * amp * 0.6 + Math.sin(t * 7 + 1.3) * amp * 0.4;
  scan.wave.push(value);
  if (scan.wave.length > 120) scan.wave.shift();
  if (scan.progress >= 1) {
    const world = WORLDS.find((w) => w.id === scan.targetId) ?? null;
    scan.result = conclude(scan.active, world, ship, scan.signal);
    const done = scan.active;
    scan.active = null;
    return { done, result: scan.result };
  }
  return { done: null, result: null };
}

/** What a finished sweep concludes, per instrument. */
function conclude(kind, world, ship, signal) {
  if (kind === 'scanner') {
    const rows = WORLDS.map((w) => {
      const leg = legCost(ship.x, ship.y, w.x, w.y);
      return { id: w.id, name: w.name, dist: leg.dist, fuel: leg.fuel, hours: leg.hours, signal: signalFor(ship.x, ship.y, w, SCAN.longRange) };
    });
    return { kind, rows };
  }
  if (kind === 'spectro') {
    const main = Math.min(96, 42 + Math.round(signal * 54));
    return {
      kind, world: world.id, name: world.name,
      composition: [
        { resource: world.resourceName, pct: main },
        { resource: 'Silicates', pct: Math.round((100 - main) * 0.6) },
        { resource: 'Trace metals', pct: 100 - main - Math.round((100 - main) * 0.6) },
      ],
      note: signal > 0.7 ? 'Strong return. Composition certain.' : 'Faint return. Move closer to be sure.',
    };
  }
  if (kind === 'sampler') {
    return { kind, world: world.id, name: world.name, resource: world.resource, resourceName: world.resourceName };
  }
  if (kind === 'probe') {
    return {
      kind, world: world.id, name: world.name,
      note: world.id === 'glaciem'
        ? 'Warm water under the ice. A buried ocean, liquid and moving.'
        : 'Ruins under the dusk line. Walls, streets, a dead grid.',
    };
  }
  return {
    kind, world: world.id, name: world.name,
    note: 'Mass where no mass should be. The storm eye is heavier than the storm.',
  };
}

/** The nearest world to the ship, for targeting with the mouse or the keys. */
export function nearestWorld(shipX, shipY) {
  let best = null;
  let bestD = Infinity;
  for (const w of WORLDS) {
    const d = Math.hypot(shipX - w.x, shipY - w.y) - w.radius;
    if (d < bestD) { bestD = d; best = w; }
  }
  return { world: best, dist: bestD };
}
