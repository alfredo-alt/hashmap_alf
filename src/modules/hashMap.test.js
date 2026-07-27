// hashMap.test.js
// Odin: HashMap project.

import { HashMap } from './hashMap.js';
import { LinkedList } from './linkedList.js';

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
  it('stores the entry as a LinkedList node that can be found in its bucket', () => {
    const map = new HashMap();
    map.set('Carlos', 'I am the value.');

    const index = map.hash('Carlos');
    expect(map.buckets[index]).toBeInstanceOf(LinkedList);
    expect(map.buckets[index].size()).toBe(1);
    expect(map.buckets[index].at(0)).toEqual({
      key: 'Carlos',
      value: 'I am the value.',
    });
  });

  it('overwrites the value when the same key is set again (update, not collision)', () => {
    const map = new HashMap();
    map.set('Carlos', 'I am the old value.');
    map.set('Carlos', 'I am the new value.');

    const index = map.hash('Carlos');
    // Still only ONE node for 'Carlos', holding the latest value.
    expect(map.buckets[index].size()).toBe(1);
    expect(map.buckets[index].at(0)).toEqual({
      key: 'Carlos',
      value: 'I am the new value.',
    });
  });

  it('keeps both entries as separate nodes when two different keys collide on the same bucket', () => {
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
    expect(map.buckets[index].size()).toBe(2);
    expect(map.buckets[index].at(0)).toEqual({ key: keyA, value: 'value A' });
    expect(map.buckets[index].at(1)).toEqual({ key: keyB, value: 'value B' });
  });
});

describe('growth functionality', () => {
  it('does not grow before the load factor threshold is reached', () => {
    // capacity 16 * loadFactor 0.75 = 12 -> the 12th entry is the one
    // that should trigger growth, so 11 entries must NOT trigger it yet.
    const map = new HashMap();
    for (let i = 0; i < 11; i += 1) {
      map.set(`key${i}`, i);
    }
    expect(map.capacity).toBe(16);
  });

  it('doubles the capacity once the load factor is reached', () => {
    const map = new HashMap();
    for (let i = 0; i < 12; i += 1) {
      map.set(`key${i}`, i);
    }
    expect(map.capacity).toBe(32);
  });

  it('keeps every entry retrievable after growing (nothing gets lost)', () => {
    const map = new HashMap();
    for (let i = 0; i < 20; i += 1) {
      map.set(`key${i}`, i);
    }

    for (let i = 0; i < 20; i += 1) {
      const key = `key${i}`;
      const index = map.hash(key);
      const bucket = map.buckets[index];
      const entry = bucket && bucket.find((candidate) => candidate.key === key);
      expect(entry).toEqual({ key, value: i });
    }
  });

  it('updating an existing key never triggers growth by itself', () => {
    const map = new HashMap();
    map.set('a', 1);
    map.set('a', 2);
    map.set('a', 3);
    expect(map.capacity).toBe(16);
  });
});
