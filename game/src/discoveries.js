// The discovery log: fourteen named discoveries and the expedition log that
// records them. A discovery is found by scanning, probing or sampling its world;
// finding one applies its effect at once (an instrument unlock, a cheaper lane,
// a better yield) and writes one log line. The log is the game's memory: every
// entry carries its sol and hour, and the panel shows the newest first.
import { DISCOVERIES } from './system.js';

/** A fresh expedition log: the captain's opening entry, then room to grow. */
export function createLog() {
  return [
    { sol: 1, hour: 8, tag: 'LOG', text: 'Left Veyl berth. The Reach is unmapped and the tank is full.' },
    { sol: 1, hour: 11, tag: 'SCAN', text: 'Long-range sweep: ten worlds on the chart. All of them worth reaching.' },
    { sol: 2, hour: 9, tag: 'SCAN', text: 'Spectrometer calibrated on Veyl\'s rings. Helion-3 reads strong.' },
  ];
}

/** Append one entry. Returns the entry. */
export function logAdd(log, sol, hour, tag, text) {
  const entry = { sol, hour, tag, text };
  log.push(entry);
  return entry;
}

/** Which discoveries have been found, by id. */
export function createFound() {
  return {};
}

/**
 * Find a discovery by id. Applies nothing by itself — the game applies the
 * effect — but returns the discovery and writes the log line, or null when it
 * was already found.
 */
export function findDiscovery(found, log, sol, hour, discoveryId) {
  if (found[discoveryId]) return null;
  const d = DISCOVERIES.find((x) => x.id === discoveryId);
  if (!d) return null;
  found[discoveryId] = true;
  logAdd(log, sol, hour, 'FIND', `${d.name} — ${d.text}`);
  return d;
}

/** How many discoveries are found. */
export function foundCount(found) {
  return Object.keys(found).length;
}

/** The discovery for a world, if it has one and it is still unfound. */
export function undiscoveredFor(found, worldId) {
  return DISCOVERIES.find((d) => d.world === worldId && !found[d.id]) ?? null;
}
