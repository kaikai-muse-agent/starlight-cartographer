// Cargo, refining and trade: the resource loop. Sampling fills the hold; the
// Anvil refines Cryo-Ice into fuel and Starspores into fuel once the Ember Choir
// is found; the Halcyon Wreck trades three of any resource for one of another.
// Every number the HUD shows comes from this one store.
import { RESOURCES } from './system.js';

/** An empty hold: every resource at zero, capacity 100. */
export function createCargo(capacity = 100) {
  const amounts = {};
  for (const r of RESOURCES) amounts[r.id] = 0;
  return { amounts, capacity };
}

/** Total units aboard. */
export function cargoUsed(cargo) {
  return Object.values(cargo.amounts).reduce((sum, n) => sum + n, 0);
}

/** Room left in the hold. */
export function cargoFree(cargo) {
  return Math.max(0, cargo.capacity - cargoUsed(cargo));
}

/** Add units, capped by free space. Returns how many actually went in. */
export function cargoAdd(cargo, resourceId, n) {
  const room = cargoFree(cargo);
  const added = Math.max(0, Math.min(n, room));
  cargo.amounts[resourceId] += added;
  return added;
}

/** Take units out. Returns how many were actually taken. */
export function cargoTake(cargo, resourceId, n) {
  const taken = Math.min(n, cargo.amounts[resourceId]);
  cargo.amounts[resourceId] -= taken;
  return taken;
}

/** Whether the hold can pay a cost list like [{r, n}]. */
export function canPay(cargo, cost) {
  return cost.every((c) => cargo.amounts[c.r] >= c.n);
}

/** Pay a cost list. Call only after canPay. */
export function payCost(cargo, cost) {
  for (const c of cost) cargo.amounts[c.r] -= c.n;
}

/**
 * Refine at the Anvil (or in flight with the Auto-Refinery): 10 Cryo-Ice become
 * 25 fuel; after the Ember Choir discovery, 8 Starspores become 20 fuel.
 * Returns the fuel gained, or 0 when the recipe cannot run.
 */
export function refineIce(cargo, cheap) {
  const need = cheap ? 5 : 10;
  if (cargo.amounts.cryo < need) return 0;
  cargo.amounts.cryo -= need;
  return 25;
}

export function refineSpores(cargo) {
  if (cargo.amounts.spores < 8) return 0;
  cargo.amounts.spores -= 8;
  return 20;
}

/** Trade at the Halcyon Wreck: 3 of one resource for 1 of another. */
export function trade(cargo, fromId, toId) {
  if (fromId === toId) return false;
  if (cargo.amounts[fromId] < 3) return false;
  cargo.amounts[fromId] -= 3;
  cargo.amounts[toId] += 1;
  return true;
}
