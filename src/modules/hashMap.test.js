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

describe('get functionality', () => {
  it('returns null for a key that was never set', () => {
    const map = new HashMap();
    expect(map.get('missing')).toBeNull();
  });

  it('returns the value assigned to a key', () => {
    const map = new HashMap();
    map.set('name', 'Alfredo');
    expect(map.get('name')).toBe('Alfredo');
  });

  it('returns the latest value after an update', () => {
    const map = new HashMap();
    map.set('name', 'old');
    map.set('name', 'new');
    expect(map.get('name')).toBe('new');
  });

  it('finds the correct value among colliding keys in the same bucket', () => {
    const map = new HashMap();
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

    expect(map.get(keyA)).toBe('value A');
    expect(map.get(keyB)).toBe('value B');
  });
});

describe('has functionality', () => {
  it('returns false for an empty map', () => {
    const map = new HashMap();
    expect(map.has('anything')).toBe(false);
  });

  it('returns true for a key that was set', () => {
    const map = new HashMap();
    map.set('name', 'Alfredo');
    expect(map.has('name')).toBe(true);
  });

  it('returns false for a key that was never set', () => {
    const map = new HashMap();
    map.set('name', 'Alfredo');
    expect(map.has('missing')).toBe(false);
  });
});

describe('remove functionality', () => {
  it('returns false when removing from an empty map', () => {
    const map = new HashMap();
    expect(map.remove('missing')).toBe(false);
  });

  it('returns false when the key does not exist', () => {
    const map = new HashMap();
    map.set('name', 'Alfredo');
    expect(map.remove('missing')).toBe(false);
  });

  it('removes an existing key and returns true', () => {
    const map = new HashMap();
    map.set('name', 'Alfredo');

    expect(map.remove('name')).toBe(true);
    expect(map.has('name')).toBe(false);
    expect(map.get('name')).toBeNull();
  });

  it('removes only the matching key, keeping its bucket siblings intact', () => {
    const map = new HashMap();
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

    map.remove(keyA);

    expect(map.has(keyA)).toBe(false);
    expect(map.get(keyB)).toBe('value B');
  });
});

describe('length functionality', () => {
  it('returns 0 for an empty map', () => {
    const map = new HashMap();
    expect(map.length()).toBe(0);
  });

  it('counts entries across multiple buckets', () => {
    const map = new HashMap();
    map.set('a', 1);
    map.set('b', 2);
    map.set('c', 3);
    expect(map.length()).toBe(3);
  });

  it('does not count an update as a new entry', () => {
    const map = new HashMap();
    map.set('a', 1);
    map.set('a', 2);
    expect(map.length()).toBe(1);
  });

  it('decreases after a removal', () => {
    const map = new HashMap();
    map.set('a', 1);
    map.set('b', 2);
    map.remove('a');
    expect(map.length()).toBe(1);
  });
});

describe('clear functionality', () => {
  it('removes every entry', () => {
    const map = new HashMap();
    map.set('a', 1);
    map.set('b', 2);

    map.clear();

    expect(map.length()).toBe(0);
    expect(map.has('a')).toBe(false);
    expect(map.has('b')).toBe(false);
  });

  it('keeps the current capacity unchanged', () => {
    const map = new HashMap();
    for (let i = 0; i < 12; i += 1) {
      map.set(`key${i}`, i);
    }
    expect(map.capacity).toBe(32); // grew once already

    map.clear();
    expect(map.capacity).toBe(32); // clear() doesn't shrink it back
  });
});

describe('keys functionality', () => {
  it('returns an empty array for an empty map', () => {
    const map = new HashMap();
    expect(map.keys()).toEqual([]);
  });

  it('returns every stored key', () => {
    const map = new HashMap();
    map.set('a', 1);
    map.set('b', 2);
    map.set('c', 3);
    expect(map.keys().sort()).toEqual(['a', 'b', 'c']);
  });
});

describe('values functionality', () => {
  it('returns an empty array for an empty map', () => {
    const map = new HashMap();
    expect(map.values()).toEqual([]);
  });

  it('returns every stored value', () => {
    const map = new HashMap();
    map.set('a', 1);
    map.set('b', 2);
    map.set('c', 3);
    expect(map.values().sort()).toEqual([1, 2, 3]);
  });

  it('keys()[i] and values()[i] correspond to the same entry', () => {
    const map = new HashMap();
    map.set('a', 1);
    map.set('b', 2);
    map.set('c', 3);

    const keys = map.keys();
    const values = map.values();

    keys.forEach((key, i) => {
      expect(map.get(key)).toBe(values[i]);
    });
  });
});
