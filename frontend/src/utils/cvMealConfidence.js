/**
 * Task 9.3 — Confidence rules for CV → manual meal flow.
 *
 * The backend returns categorical confidence: "low" | "medium" | "high".
 * Product spec references ~70%: we treat "low" as below that effective threshold
 * and skip AI prefill (user enters data manually). See docs/cv-meal-photo-api.md.
 */

/** @typedef {'low'|'medium'|'high'|string} CategoricalConfidence */

/**
 * When true, the client should not pre-fill the meal form from AI macros;
 * user is directed to manual entry only (same intent as numeric score &lt; 0.70).
 * @param {string|undefined|null} confidence
 * @returns {boolean}
 */
export function isManualEntryOnlyConfidence(confidence) {
  const c = String(confidence ?? 'medium').trim().toLowerCase();
  return c === 'low';
}
