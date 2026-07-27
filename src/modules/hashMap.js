// hashMap.js
// Odin: HashMap project.

import { LinkedList } from './linkedList.js';

/**
 * A hash map that only accepts string keys, backed by an array of
 * buckets. Each bucket is one of our own LinkedList instances, holding
 * one node per { key, value } entry that lands on that hash code
 * (collisions get chained together in the same bucket's list).
 */
class HashMap {
  /**
   * @param {number} loadFactor - ratio of (entries / capacity) at which
   *   the map should grow to reduce collisions. Odin's default is 0.75.
   * @param {number} capacity - initial number of buckets. Odin's
   *   default is 16.
   */
  constructor(loadFactor = 0.75, capacity = 16) {
    this.loadFactor = loadFactor;
    this.capacity = capacity;
    this.buckets = new Array(capacity);
    // Maintained incrementally (set()/remove()/clear() update it directly)
    // instead of recomputed by summing every bucket's size on each read --
    // that would make every set() call cost O(n), turning building an
    // n-entry map into O(n^2) overall.
    this.length = 0;
  }

  /**
   * Produces a hash code for a given string key, guaranteed to fall
   * within [0, this.capacity).
   *
   * The modulo `%` is applied on every iteration of the loop (not once
   * at the end) so that `hashCode` never has the chance to exceed
   * JavaScript's safe integer range, even for very long keys.
   *
   * @param {string} key
   * @returns {number} the hash code / bucket index for this key.
   */
  hash(key) {
    let hashCode = 0;
    const primeNumber = 31;

    for (let i = 0; i < key.length; i += 1) {
      hashCode = (primeNumber * hashCode + key.charCodeAt(i)) % this.capacity;
    }

    return hashCode;
  }

  /**
   * Defensive guard used before touching `this.buckets[index]` directly.
   * In practice `hash()` always returns a value already inside range
   * (since it applies `% capacity`), so this should never actually
   * trigger in normal use -- it's a safety net against future bugs
   * (e.g. forgetting to resize `buckets` when `capacity` grows).
   * @param {number} index
   */
  #assertIndexInBounds(index) {
    if (index < 0 || index >= this.buckets.length) {
      throw new Error('Trying to access index out of bounds');
    }
  }

  /**
   * Low-level insertion: creates the bucket's LinkedList if it doesn't
   * exist yet, then appends the entry. Doesn't check for existing keys
   * or trigger growth -- callers are responsible for that (set() checks
   * for updates/growth; #grow() calls this only with keys it already
   * knows are unique, while rebuilding buckets).
   * @param {number} index
   * @param {string} key
   * @param {*} value
   */
  #appendToBucket(index, key, value) {
    if (!this.buckets[index]) {
      this.buckets[index] = new LinkedList();
    }
    this.buckets[index].append({ key, value });
  }

  /**
   * Assigns `value` to `key`. If `key` already exists anywhere in the
   * map, its value is overwritten instead of creating a duplicate entry.
   * @param {string} key
   * @param {*} value
   */
  set(key, value) {
    const index = this.hash(key);
    this.#assertIndexInBounds(index);

    // Same key already present in this bucket's chain -> update in
    // place instead of appending a duplicate (this IS an update, not a
    // collision, since it's the same key). `find()` returns the actual
    // { key, value } object by reference, so mutating `.value` on it
    // updates the real entry stored in the list.
    if (this.buckets[index]) {
      const existingEntry = this.buckets[index].find(
        (entry) => entry.key === key,
      );
      if (existingEntry) {
        existingEntry.value = value;
        return;
      }
    }

    // Different/new key -> a real collision (or the bucket's first
    // entry). #appendToBucket creates the bucket's LinkedList if needed.
    this.#appendToBucket(index, key, value);
    this.length += 1;

    // Only NEW entries can push us over the load factor -- an update
    // never changes how many entries exist, so this check only needs
    // to run here, not in the update branch above.
    while (this.length / this.capacity >= this.loadFactor) {
      this.#grow();
    }
  }

  /**
   * @param {string} key
   * @returns {*} the value assigned to `key`, or `null` if the key
   * isn't in the map.
   */
  get(key) {
    const index = this.hash(key);
    this.#assertIndexInBounds(index);

    const bucket = this.buckets[index];
    if (!bucket) {
      return null;
    }

    const entry = bucket.find((candidate) => candidate.key === key);
    return entry ? entry.value : null;
  }

  /**
   * @param {string} key
   * @returns {boolean} true if `key` exists in the map, false otherwise.
   */
  has(key) {
    const index = this.hash(key);
    this.#assertIndexInBounds(index);

    const bucket = this.buckets[index];
    if (!bucket) {
      return false;
    }

    return bucket.find((candidate) => candidate.key === key) !== undefined;
  }

  /**
   * Removes the entry for `key`, if present.
   * @param {string} key
   * @returns {boolean} true if an entry was found and removed, false
   * if `key` wasn't in the map.
   */
  remove(key) {
    const index = this.hash(key);
    this.#assertIndexInBounds(index);

    const bucket = this.buckets[index];
    if (!bucket) {
      return false;
    }

    // Walk the bucket's LinkedList ONCE (via for...of / its own
    // iterator) to find the position of the matching key, tracking the
    // index ourselves so we can still call removeAt(i) -- LinkedList's
    // own findIndex() only matches by strict equality, which doesn't
    // help us here since we need to match a property (.key) of the
    // stored { key, value } object, not the whole object itself.
    let position = 0;
    for (const entry of bucket) {
      if (entry.key === key) {
        bucket.removeAt(position);
        this.length -= 1;
        return true;
      }
      position += 1;
    }

    return false;
  }

  /**
   * Removes every entry, resetting the map to an empty state (capacity
   * is left unchanged; only the stored entries are cleared).
   */
  clear() {
    this.buckets = new Array(this.capacity);
    this.length = 0;
  }

  /**
   * @returns {string[]} every key currently stored in the map, in
   * bucket order (not insertion order).
   */
  keys() {
    const keysArray = [];
    this.buckets.forEach((bucket) => {
      if (!bucket) return;
      for (const entry of bucket) {
        keysArray.push(entry.key); // 🚀 Directo al grano
      }
    });
    return keysArray;
  }

  /**
   * @returns {*[]} every value currently stored in the map, in the
   * same order as keys() (i.e. entries()[i] pairs with keys()[i]).
   */
  values() {
    const valuesArray = [];
    this.buckets.forEach((bucket) => {
      if (!bucket) return;
      for (const entry of bucket) {
        valuesArray.push(entry.value);
      }
    });
    return valuesArray;
  }

  /**
   * Collects every { key, value } entry across all buckets. Uses
   * `for...of` (single pass per bucket, via LinkedList's own iterator)
   * instead of calling `at(i)` in a loop, which would re-walk each
   * bucket from its head on every single call.
   * @returns {{key: string, value: *}[]}
   */
  entries() {
    const entries = [];
    this.buckets.forEach((bucket) => {
      if (!bucket) return;
      for (const entry of bucket) {
        entries.push(entry);
      }
    });
    return entries;
  }

  /**
   * Doubles `capacity` and rebuilds `buckets` from scratch, re-hashing
   * every existing entry into its new bucket (since hash codes depend
   * on `capacity`, indexes shift once it changes).
   *
   * Deliberately calls #appendToBucket() directly here instead of
   * set(): every key being re-inserted is already known to be unique
   * (it came from a valid map), so the update-check in set() would be
   * wasted work, and set()'s own growth-check would re-run on every
   * single re-insertion -- needlessly expensive and one recursive
   * #grow() call away from getting confusing mid-rebuild.
   */
  #grow() {
    // Collect every existing entry BEFORE we throw the old buckets away.
    const allEntries = this.entries();

    this.capacity *= 2;
    this.buckets = new Array(this.capacity);

    // Re-insert every entry: this.hash() will now spread them across
    // the new, larger set of buckets.
    allEntries.forEach(({ key, value }) => {
      this.#appendToBucket(this.hash(key), key, value);
    });
  }
}

export { HashMap };
