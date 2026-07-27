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
   * Searches a bucket's LinkedList for the node holding a given key.
   * @param {LinkedList} bucket
   * @param {string} key
   * @returns {Node|null} the matching node, or null if not found.
   */
  #findEntryNode(bucket, key) {
    let current = bucket.headNode;

    while (current) {
      if (current.value.key === key) {
        return current;
      }
      current = current.nextNode;
    }

    return null;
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

    // First entry ever landing on this bucket: start its own LinkedList.
    if (!this.buckets[index]) {
      this.buckets[index] = new LinkedList();
    }

    const bucket = this.buckets[index];

    // Same key already present in this bucket's chain -> update in
    // place instead of appending a duplicate (this IS an update, not a
    // collision, since it's the same key).
    const existingNode = this.#findEntryNode(bucket, key);
    if (existingNode) {
      existingNode.value.value = value;
      return;
    }

    // Different key that happens to hash to the same index -> a real
    // collision. Just append it alongside whatever else is already there.
    bucket.append({ key, value });

    // NOTE: growing the buckets when the load factor is exceeded will
    // be wired in once we build length() -- Odin's assignment itself
    // suggests leaving that part for later.
  }
}

export { HashMap };
