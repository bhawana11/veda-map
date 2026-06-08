/**
 * Public, keyless MapLibre GL basemap style.
 *
 * Provider: CARTO (carto.com/basemaps)
 * Auth: None required. CARTO's GL basemap styles are freely served from their
 *       CDN with no API key for non-commercial and attribution-compliant use.
 * Schema: MapLibre GL Style Spec v8 / OpenMapTiles vector tile schema.
 * Attribution required: "© CARTO © OpenStreetMap contributors"
 *
 * Why we treat the style URL as data, not a literal buried in the map init:
 * swapping to a lighter style (positron) for print export, or to a satellite
 * backdrop for a different dataset, is a one-line change here — not a grep
 * through component files. The basemap is a design decision, and design
 * decisions belong in config.
 *
 * Tradeoff vs. token-gated styles (Mapbox, Stadia): keyless styles are
 * simpler to deploy and have no per-tile billing surprises, but CARTO may
 * throttle very high traffic. For a research/demo app this is the right call.
 *
 * Alternatives if this URL becomes unavailable:
 *   - CARTO Positron (light): https://basemaps.cartocdn.com/gl/positron-gl-style/style.json
 *   - OpenFreeMap Liberty:    https://tiles.openfreemap.org/styles/liberty
 *   - MapLibre demo (low zoom limit): https://demotiles.maplibre.org/style.json
 */
export const BASEMAP_STYLE_URL =
  'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json' as const;
