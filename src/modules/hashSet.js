// hashSet.js
// Odin: HashMap project -- HashSet bonus.

import { HashMap } from './hashMap.js';

/**
 * A hash set: behaves like HashMap, but only stores keys, no values.
 *
 * Implemented by composition (wrapping a private HashMap instance)
 * rather than inheritance (extends HashMap). If HashSet extended
 * HashMap, it would inherit value-related methods like get(), set(),
 * and values() -- none of which make sense for a set. Composition lets
 * us expose only the subset of the API that actually fits a set.
 */
class HashSet {
  #map;

  /**
   * @param {number} loadFactor - forwarded to the internal HashMap.
   * @param {number} capacity - forwarded to the internal HashMap.
   */
  constructor(loadFactor = 0.75, capacity = 16) {
    this.#map = new HashMap(loadFactor, capacity);
  }

  /**
   * @returns {number} how many keys are currently in the set.
   */
  get length() {
    return this.#map.length;
  }

  /**
   * Adds `key` to the set. If it's already present, this is a no-op
   * (same key, nothing changes).
   * @param {string} key
   */
  add(key) {
    // The value is irrelevant for a set -- `true` is just a cheap,
    // readable placeholder so the underlying HashMap has something to
    // store per entry.
    this.#map.set(key, true);
  }

  /**
   * @param {string} key
   * @returns {boolean} true if `key` is in the set, false otherwise.
   */
  has(key) {
    return this.#map.has(key);
  }

  /**
   * Removes `key` from the set, if present.
   * @param {string} key
   * @returns {boolean} true if `key` was found and removed, false
   * if it wasn't in the set.
   */
  remove(key) {
    return this.#map.remove(key);
  }

  /**
   * Removes every key, resetting the set to empty.
   */
  clear() {
    this.#map.clear();
  }

  /**
   * @returns {string[]} every key currently stored in the set.
   */
  keys() {
    return this.#map.keys();
  }
}

export { HashSet };
