// The game itself: one state, one step, every rule in one place. Modes are
// title, play, log, upgrades, atlas, event, debrief, gameover and paused. The
// clock runs only in play; fuel burns only under thrust; a discovery is found by
// the instrument that answers its question, and finding one always changes what
// the player can do next. All HUD numbers are derived here, from this state.
import { STEP, CLOCK, FUEL, SCAN, VIEW, WORLD } from './config.js';
import { WORLDS, DISCOVERIES, EVENTS, UPGRADES, legCost, worldById, resourceById } from './system.js';
import { createShip, stepShip, landingCheck, bounceOff } from './ship.js';
import {
  createScanner, startLongRange, startSpectro, startSampler, startProbe,
  startGravimeter, stepScan, nearestWorld,
} from './scanner.js';
import { createCargo, cargoAdd, cargoTake, cargoUsed, refineIce, refineSpores, trade } from './resources.js';
import { createUpgrades, buyUpgrade, derivedStats } from './upgrades.js';
import { createLog, logAdd, createFound, findDiscovery, foundCount, undiscoveredFor } from './discoveries.js';
import { createEventDeck, stepEvents, applyChoice } from './events.js';
import { drawGame } from './render.js';
import { drawTitle, drawLogScreen, drawUpgrades, drawAtlas, drawEvent, drawDebrief, drawPaused, drawGameOver } from './ui.js';
import {
  ACTION_THRUST, ACTION_BRAKE, ACTION_TURN_LEFT, ACTION_TURN_RIGHT,
  ACTION_SCAN, ACTION_SPECTRO, ACTION_SAMPLE, ACTION_PROBE, ACTION_GRAVIMETER,
  ACTION_LOG, ACTION_UPGRADES, ACTION_ATLAS, ACTION_CONFIRM, ACTION_PAUSE,
  ACTION_MUTE, ACTION_RESCUE, ACTION_REFINE,
} from './input.js';

/** A brand-new expedition: fresh ship, full tank, three log entries, Sol 1. */
export function createGame(seed = 20261204) {
  const upgradesOwned = createUpgrades();
  const state = {
    seed,
    mode: 'title',
    time: 0,
    clock: { sol: 1, hour: 8, minute: 0 },
    hoursTotal: 8,
    fuel: FUEL.max,
    hull: 100,
    ship: { ...createShip(), trail: [] },
    camera: { x: 500, y: 560 },
    zoom: 1,
    cargo: createCargo(100),
    upgradesOwned,
    stats: derivedStats(upgradesOwned),
    instruments: { scanner: true, spectro: true, sampler: true, probe: false, gravimeter: false },
    scan: createScanner(),
    log: createLog(),
    found: createFound(),
    visited: {},
    samples: 0,
    route: null,
    event: null,
    eventDeck: createEventDeck(seed + 77),
    floaters: [],
    message: '',
    messageTimer: 0,
    yieldMult: { helion: 1, ferrite: 1, cryo: 1, xeno: 1, biofilm: 1, relic: 1, spores: 1 },
    spectroRangeMult: 1,
    roadOpen: false,
    cheapRefine: false,
    objective: 'Chart Veyl: press 1 to sweep, then 2 near a world to read it.',
    foundCount: 0,
    visitedCount: 0,
    cargoUsed: 0,
    over: false,
  };
  state.scan.lastKind = null;
  syncDerived(state);
  return state;
}

/** Recompute every number the HUD reads from the raw state. */
export function syncDerived(state) {
  state.foundCount = foundCount(state.found);
  state.visitedCount = Object.keys(state.visited).length;
  state.cargoUsed = cargoUsed(state.cargo);
  state.stats = derivedStats(state.upgradesOwned);
  state.cargo.capacity = state.stats.cargoCap;
}

/** Move the mission clock forward by hours (fractional ok). */
function addHours(state, hours) {
  state.hoursTotal += hours;
  const total = state.hoursTotal;
  state.clock.sol = Math.floor(total / CLOCK.hoursPerSol) + 1;
  const inSol = total % CLOCK.hoursPerSol;
  state.clock.hour = Math.floor(inSol);
  state.clock.minute = Math.floor((inSol - state.clock.hour) * 60);
  if (state.clock.sol > CLOCK.endSol) {
    state.mode = 'debrief';
    state.over = true;
  }
}

function setMessage(state, text, seconds = 4) {
  state.message = text;
  state.messageTimer = seconds;
}

/** Apply one discovery's effect the moment it is found. */
function applyDiscoveryEffect(state, d) {
  switch (d.effect) {
    case 'yield-helion': state.yieldMult.helion = 2; break;
    case 'yield-xeno': state.yieldMult.xeno = 2; break;
    case 'yield-ferrite': state.yieldMult.ferrite = 2; break;
    case 'yield-relic': state.yieldMult.relic = 2; break;
    case 'yield-biofilm': state.yieldMult.biofilm = 2; break;
    case 'unlock-probe': state.instruments.probe = true; setMessage(state, 'Deep Probe unlocked — press 4 near ice or rock.'); break;
    case 'unlock-gravimeter': state.instruments.gravimeter = true; setMessage(state, 'Gravimeter unlocked — press 5 to weigh the dark.'); break;
    case 'range-spectro': state.spectroRangeMult = 2; break;
    case 'unlock-road': state.roadOpen = true; break;
    case 'cheap-refine': state.cheapRefine = true; break;
    case 'unlock-anomaly': break;
    case 'cheap-maelstrom': break;
    case 'recipe-spores': break;
    case 'atlas-complete': break;
    default: break;
  }
}

/** Find a discovery, log it, apply its effect, and maybe complete the atlas. */
function grantDiscovery(state, id) {
  const d = findDiscovery(state.found, state.log, state.clock.sol, state.clock.hour, id);
  if (!d) return null;
  applyDiscoveryEffect(state, d);
  syncDerived(state);
  if (state.foundCount === 13) {
    const last = grantDiscovery(state, 'd14');
    if (last) return d;
  }
  return d;
}

/** What a finished scan concludes: log it, pay it out, maybe find something. */
function resolveScan(state, audio, done) {
  const r = done.result;
  const world = r.world ? worldById(r.world) : null;
  if (r.kind === 'scanner') {
    logAdd(state.log, state.clock.sol, state.clock.hour, 'SCAN', `Long-range sweep: ${r.rows.length} worlds charted, strongest signal ${r.rows.slice().sort((a, b) => b.signal - a.signal)[0].name}.`);
    setMessage(state, 'Sweep complete — every world reports a distance and a fuel cost.');
  } else if (r.kind === 'spectro' && world) {
    state.scan.known[world.id] = { ...(state.scan.known[world.id] ?? {}), spectro: true };
    logAdd(state.log, state.clock.sol, state.clock.hour, 'SCAN', `${world.name} reads ${r.composition[0].pct}% ${r.composition[0].resource}. ${r.note}`);
    const d = undiscoveredFor(state.found, world.id);
    if (d && ['d01', 'd02', 'd03', 'd06', 'd09'].includes(d.id)) {
      grantDiscovery(state, d.id);
      audio.discovery();
    }
    if (world.id === 'glaciem') grantDiscovery(state, 'd04');
    if (world.id === 'maelstrom') grantDiscovery(state, 'd05');
  } else if (r.kind === 'sampler' && world) {
    const base = 8 + state.stats.drillBonus;
    const amount = Math.round(base * state.yieldMult[world.resource]);
    const added = cargoAdd(state.cargo, world.resource, amount);
    state.samples += 1;
    state.floaters.push({ x: state.ship.x, y: state.ship.y - 30, text: `+${added} ${world.resourceName}`, life: 1, color: '#57d9a3' });
    logAdd(state.log, state.clock.sol, state.clock.hour, 'SAMPLE', `Sampled ${world.name}: +${added} ${world.resourceName}.`);
    audio.sample();
    const d = undiscoveredFor(state.found, world.id);
    if (d && ['d08'].includes(d.id)) grantDiscovery(state, d.id);
    if (world.id === 'maelstrom' && !state.found.d13) {
      grantDiscovery(state, 'd13');
      audio.discovery();
    }
    if (world.id === 'anvil') grantDiscovery(state, 'd10');
    syncDerived(state);
  } else if (r.kind === 'probe' && world) {
    if (world.id === 'umbra') {
      grantDiscovery(state, 'd07');
      audio.discovery();
    } else {
      logAdd(state.log, state.clock.sol, state.clock.hour, 'PROBE', `Deep probe on ${world.name}: solid rock to 40 km. Nothing more.`);
    }
  } else if (r.kind === 'gravimeter' && world) {
    const added = cargoAdd(state.cargo, world.resource, 6);
    logAdd(state.log, state.clock.sol, state.clock.hour, 'GRAVI', `Gravimeter on ${world.name}: a hidden pocket, +${added} ${world.resourceName}.`);
    state.floaters.push({ x: state.ship.x, y: state.ship.y - 30, text: `+${added} ${world.resourceName}`, life: 1, color: '#c9a8ff' });
    syncDerived(state);
  }
}

/** The effect sink random-event choices write into. */
function makeFx(state) {
  return {
    addFuel(n) { state.fuel = Math.max(0, Math.min(state.stats.fuelMax, state.fuel + n)); },
    addHours(n) { addHours(state, n); },
    addHull(n) {
      state.hull = Math.max(0, Math.min(100, state.hull + n));
      if (state.hull <= 0) { state.mode = 'gameover'; state.over = true; }
    },
    addResource(r, n) { cargoAdd(state.cargo, r, n); syncDerived(state); },
    payResource(r, n) { cargoTake(state.cargo, r, n); syncDerived(state); },
    grantDiscovery() {
      const next = DISCOVERIES.find((d) => !d.world && !state.found[d.id] && d.id !== 'd14' && d.id !== 'd12');
      if (next) grantDiscovery(state, next.id);
    },
  };
}

/** Handle a mouse click: title starts, worlds set routes, panels take clicks. */
function handleClick(state, mouse, audio) {
  if (!mouse.clicked) return;
  audio.unlock();
  if (state.mode === 'title' || state.mode === 'debrief' || state.mode === 'gameover') {
    if (state.mode === 'title') startPlay(state);
    else resetGame(state);
    return;
  }
  if (state.mode === 'upgrades') {
    const idx = Math.floor((mouse.y - 140) / 48);
    if (mouse.x > 160 && mouse.x < 1120 && idx >= 0 && idx < 10) {
      const u = UPGRADES[idx];
      if (u && buyUpgrade(state.cargo, state.upgradesOwned, u.id)) {
        audio.click();
        logAdd(state.log, state.clock.sol, state.clock.hour, 'FIT', `Fitted ${u.name} level ${state.upgradesOwned[u.id]}.`);
        syncDerived(state);
      }
    }
    return;
  }
  if (state.mode === 'event') {
    if (mouse.x > 330 && mouse.x < 950) {
      if (mouse.y > 360 && mouse.y < 404) chooseEvent(state, 0, audio);
      else if (mouse.y > 416 && mouse.y < 460) chooseEvent(state, 1, audio);
    }
    return;
  }
  if (state.mode !== 'play') return;
  const wx = mouse.x + state.camera.x;
  const wy = mouse.y + state.camera.y;
  let best = null;
  let bestD = Infinity;
  for (const w of WORLDS) {
    const d = Math.hypot(wx - w.x, wy - w.y);
    if (d < w.radius * 1.6 && d < bestD) { bestD = d; best = w; }
  }
  if (best) {
    const leg = legCost(state.ship.x, state.ship.y, best.x, best.y);
    const fuel = state.roadOpen && best.id === 'maelstrom' ? Math.ceil(leg.fuel / 3) : leg.fuel;
    state.route = { targetId: best.id, fuel, hours: leg.hours };
    setMessage(state, `Route set: ${best.name} — ${fuel} fuel, ${leg.hours} h. Fly there and land soft to sample.`);
    audio.click();
  }
}

function startPlay(state) {
  state.mode = 'play';
}

function resetGame(state) {
  const fresh = createGame(state.seed);
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}

function chooseEvent(state, index, audio) {
  if (!state.event) return;
  const ev = state.event;
  const outcome = applyChoice(ev, index, makeFx(state));
  logAdd(state.log, state.clock.sol, state.clock.hour, 'EVENT', outcome);
  if (ev.id === 'anomaly' && index === 0) grantDiscovery(state, 'd11');
  state.event = null;
  state.mode = 'play';
  audio.click();
  syncDerived(state);
}

/** One fixed step of the whole game. */
export function stepGame(state, input, audio, dt) {
  state.time += dt;
  const held = input.heldActions();
  const actions = input.takeActions();
  const mouse = input.takeMouse();

  if (actions & ACTION_MUTE) {
    const muted = audio.toggleMute();
    setMessage(state, muted ? 'Sound muted.' : 'Sound on.');
  }

  if (state.mode === 'title' || state.mode === 'debrief' || state.mode === 'gameover') {
    if (actions & ACTION_CONFIRM) {
      if (state.mode === 'title') startPlay(state);
      else resetGame(state);
    }
    handleClick(state, mouse, audio);
    return;
  }

  if (actions & ACTION_PAUSE) {
    if (state.mode === 'paused') state.mode = 'play';
    else if (state.mode === 'play') state.mode = 'paused';
    else if (state.mode === 'log' || state.mode === 'upgrades' || state.mode === 'atlas') state.mode = 'play';
    return;
  }
  if (state.mode === 'paused') {
    handleClick(state, mouse, audio);
    return;
  }

  // Panels.
  if (actions & ACTION_LOG && (state.mode === 'play' || state.mode === 'log')) {
    state.mode = state.mode === 'log' ? 'play' : 'log';
    audio.click();
  }
  if (actions & ACTION_UPGRADES && (state.mode === 'play' || state.mode === 'upgrades')) {
    state.mode = state.mode === 'upgrades' ? 'play' : 'upgrades';
    audio.click();
  }
  if (actions & ACTION_ATLAS && (state.mode === 'play' || state.mode === 'atlas')) {
    state.mode = state.mode === 'atlas' ? 'play' : 'atlas';
    audio.click();
  }
  if (state.mode !== 'play' && state.mode !== 'event') {
    handleClick(state, mouse, audio);
    return;
  }

  // Event choices by key.
  if (state.mode === 'event') {
    if (actions & ACTION_SCAN) chooseEvent(state, 0, audio);
    else if (actions & ACTION_SPECTRO) chooseEvent(state, 1, audio);
    handleClick(state, mouse, audio);
    return;
  }

  // Rescue from adrift.
  if (state.ship.adrift && (actions & ACTION_RESCUE)) {
    if (state.cargo.amounts.helion >= FUEL.rescueHelion && state.clock.sol < CLOCK.endSol) {
      cargoTake(state.cargo, 'helion', FUEL.rescueHelion);
      addHours(state, FUEL.rescueSols);
      const near = nearestWorld(state.ship.x, state.ship.y).world;
      state.ship.x = near.x;
      state.ship.y = near.y + near.radius + 120;
      state.ship.vx = 0;
      state.ship.vy = 0;
      state.fuel = 30;
      state.ship.adrift = false;
      logAdd(state.log, state.clock.sol, state.clock.hour, 'EVENT', `Rescue tow to ${near.name}: 8 Helion-3, 2 sols. The tank is never free.`);
      setMessage(state, `Towed to ${near.name}. Fuel 30. Fly careful.`);
      syncDerived(state);
    } else {
      state.mode = 'gameover';
      state.over = true;
    }
    return;
  }

  // --- Flight ---
  const stats = state.stats;
  const moveBits = (held & ACTION_THRUST ? 1 : 0) | (held & ACTION_BRAKE ? 2 : 0)
    | (held & ACTION_TURN_LEFT ? 4 : 0) | (held & ACTION_TURN_RIGHT ? 8 : 0);
  const res = stepShip(state.ship, moveBits, dt, stats, state.fuel);
  state.fuel = Math.max(0, state.fuel - res.fuelUsed);
  audio.engine(state.ship.thrusting);
  if (state.fuel <= 0 && !state.ship.adrift) {
    state.ship.adrift = true;
    logAdd(state.log, state.clock.sol, state.clock.hour, 'EVENT', 'Fuel empty. The Starling drifts. Rescue is 8 Helion-3 and 2 sols — if you have them.');
  }

  // Solar sails trickle fuel near the star.
  if (stats.sails > 0 && !state.ship.adrift) {
    const dStar = Math.hypot(state.ship.x - 3200, state.ship.y - 2100);
    if (dStar < 900) state.fuel = Math.min(stats.fuelMax, state.fuel + (stats.sails * dt) / 60);
  }

  // Trail for the drift line.
  state.ship.trail.push({ x: state.ship.x, y: state.ship.y });
  if (state.ship.trail.length > 26) state.ship.trail.shift();

  // Liftoff grace: after thrusting off a world, the rim cannot re-catch the ship.
  if (state.ship.launchT > 0) state.ship.launchT -= dt;

  // Camera follows the ship.
  state.camera.x = Math.max(0, Math.min(WORLD.width - VIEW.width, state.ship.x - VIEW.width / 2));
  state.camera.y = Math.max(0, Math.min(WORLD.height - VIEW.height, state.ship.y - VIEW.height / 2));

  // Visits, landings, hard touches.
  for (const w of WORLDS) {
    const d = Math.hypot(state.ship.x - w.x, state.ship.y - w.y);
    if (d < w.radius * 2.2 && !state.visited[w.id]) {
      state.visited[w.id] = true;
      logAdd(state.log, state.clock.sol, state.clock.hour, 'ARRIVE', `Arrived at ${w.name}. ${w.blurb}`);
      if (w.id === 'maelstrom' && state.found.d08 && !state.found.d12) grantDiscovery(state, 'd12');
      syncDerived(state);
    }
    const land = state.ship.launchT > 0 ? 'none' : landingCheck(state.ship, w);
    if (land === 'landed') {
      if (state.ship.landed !== w.id) {
        state.ship.landed = w.id;
        state.ship.vx = 0;
        state.ship.vy = 0;
        setMessage(state, `Landed on ${w.name}. Press 3 to run the sampler.`);
      } else if ((moveBits & 1) !== 0) {
        // Thrust while parked lifts off again; a parked ship never rams its world.
        state.ship.landed = null;
        state.ship.launchT = 0.6;
      } else {
        state.ship.vx = 0;
        state.ship.vy = 0;
      }
    } else if (land === 'hard') {
      bounceOff(state.ship, w);
      state.hull = Math.max(0, state.hull - 12);
      setMessage(state, `Hard touch on ${w.name} — hull -12. Come in slower.`);
      if (state.hull <= 0) { state.mode = 'gameover'; state.over = true; return; }
    }
  }
  if (state.ship.landed) {
    const w = worldById(state.ship.landed);
    if (w && Math.hypot(state.ship.x - w.x, state.ship.y - w.y) > w.radius + 40) state.ship.landed = null;
  }

  // Clock: one game hour every 20 real seconds of flight.
  addHours(state, dt / 20);
  if (state.mode === 'debrief') return;

  // Instruments.
  const near = nearestWorld(state.ship.x, state.ship.y);
  if (actions & ACTION_SCAN && !state.scan.active) {
    startLongRange(state.scan, state.ship, stats.scanRangeBonus);
    state.scan.lastKind = 'scanner';
    audio.scanPing(1);
  }
  if (actions & ACTION_SPECTRO && !state.scan.active) {
    const range = SCAN.spectrometer * stats.spectroRangeMult;
    const r = startSpectro(state.scan, state.ship, near.world, range);
    if (r === 'ok') { state.scan.lastKind = 'spectro'; audio.scanPing(state.scan.signal); }
    else setMessage(state, 'Spectrometer: no world in range. Fly closer.');
  }
  if (actions & ACTION_SAMPLE && !state.scan.active) {
    const w = state.ship.landed ? worldById(state.ship.landed) : null;
    const r = startSampler(state.scan, state.ship, w);
    if (r === 'ok') { state.scan.lastKind = 'sampler'; }
    else setMessage(state, 'Sampler needs a landing. Touch down soft, then press 3.');
  }
  if (actions & ACTION_PROBE && !state.scan.active) {
    if (!state.instruments.probe) setMessage(state, 'Deep Probe not unlocked. Read Glaciem with the spectrometer first.');
    else {
      const r = startProbe(state.scan, state.ship, near.world);
      if (r === 'ok') { state.scan.lastKind = 'probe'; audio.scanPing(state.scan.signal); }
      else setMessage(state, 'Deep Probe: no world in range.');
    }
  }
  if (actions & ACTION_GRAVIMETER && !state.scan.active) {
    if (!state.instruments.gravimeter) setMessage(state, 'Gravimeter not unlocked. Read Maelstrom with the spectrometer first.');
    else if (near.dist > SCAN.gravimeter) {
      // Deep space: weigh the dark itself.
      state.scan.active = 'gravimeter';
      state.scan.targetId = null;
      state.scan.progress = 0;
      state.scan.signal = 0.4;
      state.scan.wave = [];
      state.scan.result = null;
      state.scan.lastKind = 'gravimeter';
      audio.scanPing(0.4);
    } else {
      const r = startGravimeter(state.scan, state.ship, near.world);
      if (r === 'ok') { state.scan.lastKind = 'gravimeter'; audio.scanPing(state.scan.signal); }
    }
  }

  // Advance a running sweep.
  if (state.scan.active) {
    const sweepSeconds = state.scan.active === 'spectro' && stats.spectroFast ? SCAN.sweepSeconds / 2 : SCAN.sweepSeconds;
    const seconds = state.scan.active === 'sampler' ? SCAN.sampleSeconds : sweepSeconds;
    const done = stepScan(state.scan, state.ship, dt, seconds);
    if (done && done.done) {
      if (done.result.kind === 'gravimeter' && !done.result.world) {
        logAdd(state.log, state.clock.sol, state.clock.hour, 'GRAVI', 'Deep-space gravimetry: a mass that repeats every 11 minutes. Something is counting.');
        grantDiscovery(state, 'd11');
        audio.discovery();
      } else {
        resolveScan(state, audio, done);
      }
      if (done.result.kind === 'spectro' || done.result.kind === 'sampler') audio.scanPing(1);
    }
  }

  // Refine: F at the Anvil, or anywhere with the Auto-Refinery.
  if (actions & ACTION_REFINE) {
    const nearAnvil = near.world && near.world.id === 'anvil' && near.dist < 200;
    if (!nearAnvil && stats.refinery === 0) {
      setMessage(state, 'Refining happens at the Anvil — unless the Auto-Refinery is fitted.');
    } else if (state.cargo.amounts.cryo >= (state.cheapRefine ? 5 : 10)) {
      const gained = refineIce(state.cargo, state.cheapRefine);
      state.fuel = Math.min(stats.fuelMax, state.fuel + gained);
      logAdd(state.log, state.clock.sol, state.clock.hour, 'REFINE', `Refined ice to +${gained} fuel.`);
      setMessage(state, `Refined: +${gained} fuel.`);
      syncDerived(state);
    } else if (state.found.d13 && state.cargo.amounts.spores >= 8) {
      const gained = refineSpores(state.cargo);
      state.fuel = Math.min(stats.fuelMax, state.fuel + gained);
      logAdd(state.log, state.clock.sol, state.clock.hour, 'REFINE', `Refined spores to +${gained} fuel. The choir provides.`);
      syncDerived(state);
    } else {
      setMessage(state, 'Nothing to refine: need 10 Cryo-Ice (5 with the Anvil\'s Heart).');
    }
  }

  // Random events, only in open flight.
  const ev = stepEvents(state.eventDeck, dt, state.mode === 'play' && !state.scan.active);
  if (ev) {
    state.event = ev;
    state.mode = 'event';
    audio.alarm();
  }

  // Message timer and floaters.
  if (state.messageTimer > 0) {
    state.messageTimer -= dt;
    if (state.messageTimer <= 0) state.message = '';
  }
  for (const f of state.floaters) {
    f.y -= 24 * dt;
    f.life -= dt * 0.5;
  }
  state.floaters = state.floaters.filter((f) => f.life > 0);

  // Objective follows progress.
  if (state.foundCount === 0) state.objective = 'Chart Veyl: press 1 to sweep, then 2 near a world to read it.';
  else if (state.foundCount < 14) state.objective = `${state.foundCount}/14 discoveries. Sample worlds for cargo, refine ice at the Anvil, fit upgrades with U.`;
  else state.objective = 'Atlas complete. Bring the Starling home — the Reach is mapped.';

  handleClick(state, mouse, audio);
  syncDerived(state);
}

/** Draw the current mode: the scene plus whichever overlay is open. */
export function drawState(ctx, state) {
  drawGame(ctx, state, state.time);
  switch (state.mode) {
    case 'title': drawTitle(ctx, state); break;
    case 'log': drawLogScreen(ctx, state); break;
    case 'upgrades': drawUpgrades(ctx, state); break;
    case 'atlas': drawAtlas(ctx, state); break;
    case 'event': drawEvent(ctx, state); break;
    case 'debrief': drawDebrief(ctx, state); break;
    case 'paused': drawPaused(ctx); break;
    case 'gameover': drawGameOver(ctx, state); break;
    default: break;
  }
}
