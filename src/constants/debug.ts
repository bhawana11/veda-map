/**
 * Debug flags — all default to false.
 *
 * These are compile-time constants, not runtime config. Flip the relevant
 * flag locally to re-enable a debug visualisation; restore it to false
 * before committing. Nothing under this file should ever reach production.
 */

/**
 * When true, renders a ScatterplotLayer at known geographic coordinates to
 * verify that deck.gl and MapLibre share exactly one camera with no drift,
 * lag, or pixel offset at any zoom level.
 *
 * Phase 4 verification procedure:
 *   1. Set to true, run `npm run dev`.
 *   2. Pan, zoom, and rotate the map — the dots must stay glued to their
 *      geographic positions with zero drift.
 *   3. Confirm there is exactly one map canvas and one deck.gl canvas in
 *      DevTools → Elements (no duplicate canvases from StrictMode).
 *   4. Confirm Network tab shows only basemap requests — no openveda.cloud.
 *   5. Restore to false once sync is confirmed.
 */
export const DEBUG_SYNC = false as const;

/**
 * Test coordinates for the sync-verification scatter plot.
 *
 * Chosen for unambiguous visual confirmation:
 *   [0, 0]        — "Null Island", open ocean, impossible to confuse
 *   [116.4, 39.9] — Central Beijing, major NO₂ hotspot, prominent city centre
 *   [-74.0, 40.7] — New York City, another top NO₂ hotspot in the dataset
 *
 * If a dot appears in the wrong place after a pan or zoom, the coordinate
 * ordering (lng/lat vs lat/lng) is the first thing to check.
 */
export const DEBUG_SYNC_DOTS: readonly (readonly [number, number])[] = [
  [0, 0],
  [116.4, 39.9],
  [-74.0, 40.7],
] as const;
