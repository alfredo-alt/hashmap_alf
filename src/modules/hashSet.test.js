// hashSet.test.js
// Odin: HashMap project -- HashSet bonus.

import { HashSet } from './hashSet.js';

describe('constructor defaults', () => {
  it('starts empty', () => {
    const set = new HashSet();
    expect(set.length).toBe(0);
  });
});

describe('add functionality', () => {
  it('adds a key that can then be found with has()', () => {
    const set = new HashSet();
    set.add('apple');
    expect(set.has('apple')).toBe(true);
  });

  it('does not create a duplicate when adding the same key twice', () => {
    const set = new HashSet();
    set.add('apple');
    set.add('apple');
    expect(set.length).toBe(1);
  });

  it('keeps distinct keys separate, even if they collide on the same bucket', () => {
    const set = new HashSet();
    set.add('Rama');
    set.add('Sita');
    expect(set.has('Rama')).toBe(true);
    expect(set.has('Sita')).toBe(true);
    expect(set.length).toBe(2);
  });
});

describe('has functionality', () => {
  it('returns false for an empty set', () => {
    const set = new HashSet();
    expect(set.has('anything')).toBe(false);
  });

  it('returns false for a key that was never added', () => {
    const set = new HashSet();
    set.add('apple');
    expect(set.has('banana')).toBe(false);
  });
});

describe('remove functionality', () => {
  it('returns false when removing from an empty set', () => {
    const set = new HashSet();
    expect(set.remove('missing')).toBe(false);
  });

  it('returns false when the key is not in the set', () => {
    const set = new HashSet();
    set.add('apple');
    expect(set.remove('banana')).toBe(false);
  });

  it('removes an existing key and returns true', () => {
    const set = new HashSet();
    set.add('apple');

    expect(set.remove('apple')).toBe(true);
    expect(set.has('apple')).toBe(false);
    expect(set.length).toBe(0);
  });
});

describe('length functionality', () => {
  it('counts each distinct key once', () => {
    const set = new HashSet();
    set.add('a');
    set.add('b');
    set.add('c');
    expect(set.length).toBe(3);
  });

  it('decreases after a removal', () => {
    const set = new HashSet();
    set.add('a');
    set.add('b');
    set.remove('a');
    expect(set.length).toBe(1);
  });
});

describe('clear functionality', () => {
  it('removes every key', () => {
    const set = new HashSet();
    set.add('a');
    set.add('b');

    set.clear();

    expect(set.length).toBe(0);
    expect(set.has('a')).toBe(false);
    expect(set.has('b')).toBe(false);
  });
});

describe('keys functionality', () => {
  it('returns an empty array for an empty set', () => {
    const set = new HashSet();
    expect(set.keys()).toEqual([]);
  });

  it('returns every added key', () => {
    const set = new HashSet();
    set.add('a');
    set.add('b');
    set.add('c');
    expect(set.keys().sort()).toEqual(['a', 'b', 'c']);
  });
});

describe('growth (inherited behavior from the wrapped HashMap)', () => {
  it('keeps every key retrievable after growing past the load factor', () => {
    const set = new HashSet();
    for (let i = 0; i < 20; i += 1) {
      set.add(`key${i}`);
    }

    for (let i = 0; i < 20; i += 1) {
      expect(set.has(`key${i}`)).toBe(true);
    }
    expect(set.length).toBe(20);
  });
});
