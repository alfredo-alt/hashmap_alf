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

describe('set functionality', () => {
  it('stores a value that can be found in its bucket', () => {
    const map = new HashMap();
    map.set('Carlos', 'I am the value.');

    const index = map.hash('Carlos');
    expect(map.buckets[index]).toEqual([['Carlos', 'I am the value.']]);
  });

  it('overwrites the value when the same key is set again (update, not collision)', () => {
    const map = new HashMap();
    map.set('Carlos', 'I am the old value.');
    map.set('Carlos', 'I am the new value.');

    const index = map.hash('Carlos');
    // Only ONE entry for 'Carlos', holding the latest value.
    expect(map.buckets[index]).toEqual([['Carlos', 'I am the new value.']]);
  });

  it('keeps both entries when two different keys collide on the same bucket', () => {
    const map = new HashMap();

    // Find two different keys that hash to the same bucket index.
    let keyA;
    let keyB;
    for (let i = 0; i < 1000; i += 1) {
      const candidate = `key${i}`;
      if (!keyA) {
        keyA = candidate;
      } else if (map.hash(candidate) === map.hash(keyA)) {
        keyB = candidate;
        break;
      }
    }

    map.set(keyA, 'value A');
    map.set(keyB, 'value B');

    const index = map.hash(keyA);
    expect(map.buckets[index]).toEqual([
      [keyA, 'value A'],
      [keyB, 'value B'],
    ]);
  });
});
