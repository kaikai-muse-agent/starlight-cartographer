// Random events: five interruptions, each with two choices and a real price.
// Events fire only in open flight, never inside a panel, and never twice in a
// row from the same deck. Applying a choice mutates the game through the effects
// object the game hands in (fuel, hull, hours, cargo, discovery).
import { EVENTS } from './system.js';
import { createRandom } from './random.js';

/** An event deck: the five events shuffled, drawn in order, reshuffled when empty. */
export function createEventDeck(seed) {
  const rng = createRandom(seed);
  return { rng, deck: [], timer: 55 + rng.range(0, 20) };
}

function shuffleDeck(deck, rng) {
  const ids = EVENTS.map((e) => e.id);
  for (let i = ids.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng.next() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  deck.deck = ids;
}

/**
 * Tick the event clock. Returns the next event to present, or null. `open` is
 * false while a panel or modal is up, so events never interrupt a decision.
 */
export function stepEvents(deck, dt, open) {
  if (!open) return null;
  deck.timer -= dt;
  if (deck.timer > 0) return null;
  if (deck.deck.length === 0) shuffleDeck(deck, deck.rng);
  const id = deck.deck.shift();
  deck.timer = 50 + deck.rng.next() * 35;
  return EVENTS.find((e) => e.id === id) ?? null;
}

/**
 * Apply one choice. `fx` is the game's effect sink: { addFuel, addHours,
 * addHull, addResource, payResource, grantDiscovery }. Returns a one-line
 * outcome for the log.
 */
export function applyChoice(event, choiceIndex, fx) {
  const choice = event.choices[choiceIndex] ?? event.choices[0];
  const a = choice.apply;
  if (a.fuel) fx.addFuel(a.fuel);
  if (a.hours) fx.addHours(a.hours);
  if (a.hull) fx.addHull(a.hull);
  if (a.gain) fx.addResource(a.gain.r, a.gain.n);
  if (a.pay) fx.payResource(a.pay.r, a.pay.n);
  if (a.discovery) fx.grantDiscovery();
  return `${event.name}: ${choice.label}.`;
}
