// A small seeded generator (mulberry32) so the starfield, the nebula and every
// staged screenshot are the same on every run from the same seed. Nothing here
// reads Math.random, so a ?seed=N link always paints the same sky.
/** Build a generator from an integer seed. */
export function createRandom(seed) {
  let a = seed >>> 0;
  function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    /** A float in [min, max). */
    range(min, max) {
      return min + next() * (max - min);
    },
    /** An integer in [min, max]. */
    int(min, max) {
      return Math.floor(min + next() * (max - min + 1));
    },
    /** Pick one entry from an array. */
    pick(list) {
      return list[Math.floor(next() * list.length)];
    },
  };
}
