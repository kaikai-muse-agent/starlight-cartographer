// The four staged screenshots. Each one builds a real game state — the same
// constructors and numbers live play uses — then sets its clock, position,
// cargo, log and scan to one exact moment. Nothing is drawn that the game
// cannot draw; staging only chooses the moment. Every staged log holds exactly
// 18 entries, so the title's count and the HUD agree in every frame.
import { createGame, syncDerived } from './game.js';
import { SCAN } from './config.js';

/** The 17 entries every mid-game shot shares: the opening, eight discoveries. */
function baseLog() {
  return [
    { sol: 1, hour: 8, tag: 'LOG', text: 'Left Veyl berth. The Reach is unmapped and the tank is full.' },
    { sol: 1, hour: 11, tag: 'SCAN', text: 'Long-range sweep: ten worlds on the chart. All of them worth reaching.' },
    { sol: 2, hour: 9, tag: 'SCAN', text: "Spectrometer calibrated on Veyl's rings. Helion-3 reads strong." },
    { sol: 2, hour: 14, tag: 'FIND', text: "Veyl's Shepherd Moons — Two small moons herd the ring ice. Skimming their wakes triples Helion-3 yield." },
    { sol: 3, hour: 10, tag: 'ARRIVE', text: 'Arrived at Tressa. Twin moons pull a double tide across shallow crystal seas.' },
    { sol: 3, hour: 15, tag: 'FIND', text: "Tressa's Twin Tide — The twin moons pull the seas twice a day. Crystal beds are exposed at low tide." },
    { sol: 4, hour: 9, tag: 'ARRIVE', text: 'Arrived at Pyrrhos. A young world still cooling. Lava cracks glow through black crust.' },
    { sol: 4, hour: 16, tag: 'FIND', text: 'Pyrrhos Glass Sea — A cooled lava flow froze into black glass, rich in Ferrite veins.' },
    { sol: 5, hour: 11, tag: 'EVENT', text: 'Solar Storm: Ride it out behind Veyl.' },
    { sol: 6, hour: 8, tag: 'ARRIVE', text: 'Arrived at Glaciem. White caps over a dark ocean. Something warm sleeps below the ice.' },
    { sol: 6, hour: 13, tag: 'FIND', text: "Glaciem's Buried Ocean — Warm water under two kilometres of ice. The Deep Probe is yours now." },
    { sol: 7, hour: 10, tag: 'ARRIVE', text: 'Arrived at Spirefall. Crystal spires sing when the wind crosses them. Miners call it the choir.' },
    { sol: 7, hour: 15, tag: 'FIND', text: 'Spirefall Choir — The spires sing in chords. Tuned crystal doubles spectrometer range.' },
    { sol: 8, hour: 9, tag: 'ARRIVE', text: 'Arrived at Umbra. Tidally locked. One side burns, one side freezes; life hugs the dusk line.' },
    { sol: 8, hour: 14, tag: 'FIND', text: "Umbra's Long Dusk — A ribbon of twilight, twelve kilometres wide, where relic ruins stand." },
    { sol: 9, hour: 12, tag: 'ARRIVE', text: 'Arrived at Halcyon Wreck. The generation ark Halcyon, dead in orbit for a century. Her logs remain.' },
    { sol: 9, hour: 17, tag: 'FIND', text: "Halcyon's Last Log — The ark's captain logged a safe lane through the belt. The Old Road is open." },
  ];
}

/** The full 18-entry log of a completed atlas: fourteen finds and four records. */
function atlasLog() {
  const finds = [
    [2, "Veyl's Shepherd Moons"], [3, "Tressa's Twin Tide"], [4, 'Pyrrhos Glass Sea'],
    [6, "Glaciem's Buried Ocean"], [9, 'The Eye That Watches Back'], [7, 'Spirefall Choir'],
    [8, "Umbra's Long Dusk"], [9, "Halcyon's Last Log"], [11, 'Lumen Sea Bloom'],
    [11, "The Anvil's Heart"], [14, "The Cartographer's Anomaly"], [15, 'The Old Road'],
    [18, 'The Ember Choir'], [22, 'First Light of the Reach'],
  ];
  const log = [
    { sol: 1, hour: 8, tag: 'LOG', text: 'Left Veyl berth. The Reach is unmapped and the tank is full.' },
    { sol: 1, hour: 11, tag: 'SCAN', text: 'Long-range sweep: ten worlds on the chart. All of them worth reaching.' },
  ];
  for (const [sol, name] of finds) log.push({ sol, hour: 14, tag: 'FIND', text: `${name} — charted.` });
  log.push({ sol: 5, hour: 11, tag: 'EVENT', text: 'Solar Storm: Ride it out behind Veyl.' });
  log.push({ sol: 12, hour: 9, tag: 'EVENT', text: 'Distress Signal: Answered the Kestrel Dawn. 10 Relic Alloy for the trouble.' });
  log.sort((a, b) => (a.sol - b.sol) || (a.hour - b.hour));
  return log.slice(0, 18);
}

/** Fill a scan's waveform as a real sweep would have, up to `progress`. */
function fillWave(scan, progress, signal) {
  scan.wave = [];
  const amp = 0.25 + signal * 0.75;
  for (let i = 0; i < 90; i += 1) {
    const p = ((i + 1) / 90) * progress;
    const t = p * Math.PI * 2;
    scan.wave.push(Math.sin(t * 3) * amp * 0.6 + Math.sin(t * 7 + 1.3) * amp * 0.4);
  }
}

function midGameCargo(state) {
  state.cargo.amounts = { helion: 24, ferrite: 12, cryo: 18, xeno: 12, biofilm: 9, relic: 4, spores: 8 };
}

function midGameFound(state) {
  state.found = { d01: true, d02: true, d03: true, d04: true, d06: true, d07: true, d08: true, d09: true };
  state.instruments.probe = true;
  state.roadOpen = true;
  state.spectroRangeMult = 2;
  state.yieldMult.helion = 2;
  state.yieldMult.xeno = 2;
  state.yieldMult.ferrite = 2;
  state.yieldMult.relic = 2;
  state.yieldMult.biofilm = 2;
}

function midGameVisited(state) {
  state.visited = { veyl: true, tressa: true, pyrrhos: true, glaciem: true, spirefall: true, umbra: true, halcyon: true, lumen: true, anvil: true };
}

/** The cover: mid-flight thrust toward Veyl, a spectrometer sweep answering. */
function stageCover(state) {
  state.mode = 'play';
  state.clock = { sol: 12, hour: 14, minute: 26 };
  state.hoursTotal = 11 * 24 + 14 + 26 / 60;
  state.fuel = 62;
  state.hull = 100;
  state.ship.x = 1500; state.ship.y = 1050;
  state.ship.vx = -60; state.ship.vy = -40;
  state.ship.angle = Math.atan2(900 - 1050, 1150 - 1500);
  state.ship.thrusting = 1;
  state.ship.trail = [];
  for (let i = 0; i < 24; i += 1) state.ship.trail.push({ x: 1500 + (i + 1) * 14, y: 1050 + (i + 1) * 9 });
  state.camera = { x: 860, y: 690 };
  state.route = { targetId: 'tressa', fuel: 23, hours: 1 };
  state.scan.active = 'spectro';
  state.scan.lastKind = 'spectro';
  state.scan.targetId = 'veyl';
  state.scan.progress = 0.62;
  state.scan.signal = 0.86;
  fillWave(state.scan, 0.62, 0.86);
  midGameCargo(state);
  midGameFound(state);
  midGameVisited(state);
  state.upgradesOwned = { ...state.upgradesOwned, tank: 1, engine: 1, drill: 1 };
  state.log = [...baseLog(), { sol: 11, hour: 10, tag: 'FIND', text: 'Lumen Sea Bloom — The glow is one organism, planet-wide. Biofilm yields double at bloom tide.' }];
  state.objective = '8/14 discoveries. Sample worlds for cargo, refine ice at the Anvil, fit upgrades with U.';
  state.message = 'Spectrometer sweep on Veyl — signal 86%.';
  state.time = 12.5;
}

/** The scan screen: spectrometer reading Tressa at 72% signal. */
function stageScan(state) {
  state.mode = 'play';
  state.clock = { sol: 12, hour: 15, minute: 2 };
  state.hoursTotal = 11 * 24 + 15 + 2 / 60;
  state.fuel = 58;
  state.hull = 100;
  state.ship.x = 2520; state.ship.y = 820;
  state.ship.vx = -25; state.ship.vy = -12;
  state.ship.angle = Math.atan2(620 - 820, 2350 - 2520);
  state.ship.thrusting = 0;
  state.ship.trail = [];
  for (let i = 0; i < 18; i += 1) state.ship.trail.push({ x: 2520 + (i + 1) * 8, y: 820 + (i + 1) * 4 });
  state.camera = { x: 1880, y: 460 };
  state.route = { targetId: 'pyrrhos', fuel: 27, hours: 1 };
  state.scan.active = 'spectro';
  state.scan.lastKind = 'spectro';
  state.scan.targetId = 'tressa';
  state.scan.progress = 0.45;
  state.scan.signal = 0.72;
  fillWave(state.scan, 0.45, 0.72);
  midGameCargo(state);
  midGameFound(state);
  midGameVisited(state);
  state.upgradesOwned = { ...state.upgradesOwned, tank: 1, engine: 1, drill: 1 };
  state.log = [...baseLog(), { sol: 12, hour: 15, tag: 'SCAN', text: 'Tressa reads 78% Xenocrystal, 14% silicates. Composition certain.' }];
  state.objective = '8/14 discoveries. Sample worlds for cargo, refine ice at the Anvil, fit upgrades with U.';
  state.message = 'Spectrometer: Tressa reads 78% Xenocrystal.';
  state.time = 8.25;
}

/** The harvest: landed on Tressa, the sampler paying out +12 Xenocrystal. */
function stageHarvest(state) {
  state.mode = 'play';
  state.clock = { sol: 13, hour: 9, minute: 41 };
  state.hoursTotal = 12 * 24 + 9 + 41 / 60;
  state.fuel = 55;
  state.hull = 100;
  state.ship.x = 2250; state.ship.y = 660;
  state.ship.vx = 0; state.ship.vy = 0;
  state.ship.angle = -Math.PI / 2;
  state.ship.thrusting = 0;
  state.ship.landed = 'tressa';
  state.ship.trail = [];
  state.camera = { x: 1710, y: 360 };
  state.route = null;
  state.scan.active = 'sampler';
  state.scan.lastKind = 'sampler';
  state.scan.targetId = 'tressa';
  state.scan.progress = 0.8;
  state.scan.signal = 1;
  fillWave(state.scan, 0.8, 1);
  midGameCargo(state);
  state.cargo.amounts.xeno = 24;
  midGameFound(state);
  midGameVisited(state);
  state.upgradesOwned = { ...state.upgradesOwned, tank: 1, engine: 1, drill: 1 };
  state.samples = 5;
  state.log = [...baseLog(), { sol: 13, hour: 9, tag: 'SAMPLE', text: 'Sampled Tressa: +12 Xenocrystal.' }];
  state.floaters = [{ x: 2250, y: 620, text: '+12 Xenocrystal', life: 0.9, color: '#57d9a3' }];
  state.objective = '8/14 discoveries. Sample worlds for cargo, refine ice at the Anvil, fit upgrades with U.';
  state.message = 'Sampled Tressa: +12 Xenocrystal.';
  state.time = 20.75;
}

/** The atlas: a completed expedition, every world visited, all fourteen found. */
function stageAtlas(state) {
  state.mode = 'atlas';
  state.clock = { sol: 28, hour: 11, minute: 5 };
  state.hoursTotal = 27 * 24 + 11 + 5 / 60;
  state.fuel = 71;
  state.hull = 92;
  state.ship.x = 5000; state.ship.y = 2100;
  state.ship.vx = 0; state.ship.vy = 0;
  state.ship.angle = -Math.PI / 2;
  state.ship.thrusting = 0;
  state.ship.trail = [];
  state.camera = { x: 4360, y: 1740 };
  state.route = null;
  state.scan.active = null;
  state.scan.lastKind = null;
  state.scan.result = null;
  state.cargo.amounts = { helion: 40, ferrite: 30, cryo: 22, xeno: 26, biofilm: 18, relic: 12, spores: 20 };
  state.found = { d01: true, d02: true, d03: true, d04: true, d05: true, d06: true, d07: true, d08: true, d09: true, d10: true, d11: true, d12: true, d13: true, d14: true };
  state.instruments = { scanner: true, spectro: true, sampler: true, probe: true, gravimeter: true };
  state.roadOpen = true;
  state.cheapRefine = true;
  state.spectroRangeMult = 2;
  state.visited = { veyl: true, tressa: true, pyrrhos: true, glaciem: true, maelstrom: true, spirefall: true, umbra: true, halcyon: true, lumen: true, anvil: true };
  state.upgradesOwned = { tank: 2, engine: 2, scanner: 1, spectro: 1, drill: 2, cargo: 3, shield: 1, thrusters: 1, sails: 1, refinery: 1 };
  state.samples = 23;
  state.log = atlasLog();
  state.objective = 'Atlas complete. Bring the Starling home — the Reach is mapped.';
  state.message = '';
  state.time = 4.5;
}

/**
 * Set a fresh game to the named scene (cover, scan, harvest, atlas; any other
 * name is the cover) and return it. The scene is drawn twice and
 * window.__shotReady is set by main.js.
 */
export function stageShot(name, state) {
  if (name === 'scan') stageScan(state);
  else if (name === 'harvest') stageHarvest(state);
  else if (name === 'atlas') stageAtlas(state);
  else stageCover(state);
  syncDerived(state);
  return state;
}

export { SCAN };
