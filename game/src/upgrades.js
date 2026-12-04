// Upgrades: ten named items, each with levels, a resource cost and a real effect
// on the ship's numbers. Buying is a single function the game calls from the
// upgrade panel; derivedStats folds every owned level into the ship's tuning.
import { UPGRADES } from './system.js';
import { canPay, payCost } from './resources.js';
import { SHIP, FUEL } from './config.js';

/** No upgrades owned yet. */
export function createUpgrades() {
  const owned = {};
  for (const u of UPGRADES) owned[u.id] = 0;
  return owned;
}

/** The next level of an upgrade, or null when it is maxed. */
export function nextLevel(owned, upgradeId) {
  const def = UPGRADES.find((u) => u.id === upgradeId);
  if (!def) return null;
  return owned[upgradeId] < def.max ? owned[upgradeId] + 1 : null;
}

/** The cost of the next level (costs rise 50% a level). */
export function levelCost(upgradeId, level) {
  const def = UPGRADES.find((u) => u.id === upgradeId);
  if (!def) return [];
  const mult = 1 + (level - 1) * 0.5;
  return def.cost.map((c) => ({ r: c.r, n: Math.ceil(c.n * mult) }));
}

/** Buy the next level if the hold can pay. Returns true when bought. */
export function buyUpgrade(cargo, owned, upgradeId) {
  const level = nextLevel(owned, upgradeId);
  if (level === null) return false;
  const cost = levelCost(upgradeId, level);
  if (!canPay(cargo, cost)) return false;
  payCost(cargo, cost);
  owned[upgradeId] = level;
  return true;
}

/** Fold every owned level into the ship's live numbers. */
export function derivedStats(owned) {
  const s = {
    thrust: SHIP.thrust * (1 + 0.18 * owned.engine),
    turn: SHIP.turn * (1 + 0.3 * owned.thrusters),
    maxSpeed: SHIP.maxSpeed * (1 + 0.06 * owned.engine),
    brake: SHIP.brake * (1 + 0.3 * owned.thrusters),
    fuelBurn: SHIP.fuelBurn,
    fuelMax: FUEL.max + FUEL.tankBonus * owned.tank,
    cargoCap: 100 + 40 * owned.cargo,
    shield: owned.shield,
    scanRangeBonus: 1 + 0.35 * owned.scanner,
    spectroFast: owned.spectro > 0,
    drillBonus: 4 * owned.drill,
    sails: owned.sails,
    refinery: owned.refinery,
  };
  return s;
}
