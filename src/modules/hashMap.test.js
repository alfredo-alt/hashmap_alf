// hashMap.test.js
// Odin: HashMap project.

import { HashMap } from './hashMap.js';

describe('constructor defaults', () => {
  it('defaults to a load factor of 0.75 and capacity of 16', () => {
    const map = new HashMap();
    expect(map.loadFactor).toBe(0.75);
    expect(map.capacity).toBe(16);
  });
});

describe('hash functionality', () => {
  it('always returns a value within [0, capacity)', () => {
    const map = new HashMap();
    const keys = ['a', 'apple', 'banana', 'carrot', ''];

    keys.forEach((key) => {
      const hashCode = map.hash(key);
      expect(hashCode).toBeGreaterThanOrEqual(0);
      expect(hashCode).toBeLessThan(map.capacity);
    });
  });

  it('returns the same hash code for the same key (deterministic)', () => {
    const map = new HashMap();
    expect(map.hash('apple')).toBe(map.hash('apple'));
  });

  it('stays within bounds even for a very long key', () => {
    const map = new HashMap();
    const longKey = 'a'.repeat(10000);
    const hashCode = map.hash(longKey);

    expect(hashCode).toBeGreaterThanOrEqual(0);
    expect(hashCode).toBeLessThan(map.capacity);
    expect(Number.isSafeInteger(hashCode)).toBe(true);
  });
});
