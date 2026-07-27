// hashMap.js
// Odin: HashMap project.

/**
 * A hash map that only accepts string keys, backed by an array of
 * buckets. Each bucket will later hold the key-value pairs that land
 * on the same hash code (collisions).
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
}

export { HashMap };
