// Turkey Run — a small seeded random source.
// The live game seeds from the clock; the screenshot scenes seed from
// the URL query, so the same seed always rebuilds the same run.

export function makeRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickFrom(random, items) {
  return items[Math.floor(random() * items.length)];
}

export function rangeRandom(random, low, high) {
  return low + random() * (high - low);
}

export function shuffleWith(random, items) {
  const rest = items.slice();
  for (let i = rest.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const held = rest[i];
    rest[i] = rest[j];
    rest[j] = held;
  }
  return rest;
}
