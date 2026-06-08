/**
 * Pragmatic TileJSON 3.0 type — subset of the full spec.
 *
 * TiTiler's /tilejson.json endpoint returns this shape. We decode API
 * responses into this type at the fetch boundary in Phase 5 so that a
 * field rename or missing property becomes a visible parse error, not a
 * silent undefined that only surfaces as blank tiles in production.
 *
 * Full spec: https://github.com/mapbox/tilejson-spec/tree/master/3.0.0
 */
export interface TileJSON {
  readonly tilejson: string;
  /** Tile URL templates with {z}/{x}/{y} placeholders. */
  readonly tiles: readonly string[];
  readonly minzoom: number;
  readonly maxzoom: number;
  /** Overall data bounds: [west, south, east, north] in WGS-84. */
  readonly bounds?: readonly [number, number, number, number];
  /** Suggested map center: [longitude, latitude, zoom]. */
  readonly center?: readonly [number, number, number];
  readonly attribution?: string;
  readonly name?: string;
  readonly description?: string;
}
