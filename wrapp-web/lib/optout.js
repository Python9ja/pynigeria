// lib/optout.js — opt-out handling per spec section 13 item 8.
// No module-level global. Accept the list as an argument.
// Match on senderKey. Drop opted-out senders at parse time, before any metric.

/**
 * Normalise an opt-out list (array of senderKeys, or {senderKeys: []}).
 * @param {string[]|{senderKeys?: string[]}} input
 * @returns {Set<string>}
 */
export function optOutSet(input) {
  const list = Array.isArray(input) ? input : (input?.senderKeys ?? []);
  return new Set(list.filter(Boolean).map(String));
}

/**
 * True if this sender is opted out.
 * @param {Set<string>} set
 * @param {string} senderKey
 */
export function isOptedOut(set, senderKey) {
  return set.has(senderKey);
}

/**
 * Filter records so opted-out senders never reach a reducer.
 * @param {Array} records
 * @param {Set<string>} set
 */
export function dropOptedOut(records, set) {
  if (!set || set.size === 0) return records;
  return records.filter((r) => !r.senderKey || !set.has(r.senderKey));
}
