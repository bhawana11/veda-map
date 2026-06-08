/**
 * Pragmatic STAC 1.0.0 types — only the fields this app actually reads.
 *
 * Why model these before fetching (Phase 5): the most common "blank map"
 * failure is an API assumption that's slightly wrong — a property name, a
 * nesting level, a null vs. absent field. By declaring the expected shape
 * here as a TypeScript type, the Phase 5 fetch boundary can decode into
 * these types immediately; any mismatch becomes a parse-time error instead
 * of a runtime surprise discovered while staring at an empty canvas.
 *
 * Unknown/extra fields from real API responses are absorbed by the
 * `[key: string]: unknown` index signatures; we don't need to model every
 * field, just the ones we'll access.
 *
 * Full spec: https://github.com/radiantearth/stac-spec
 */

export interface StacLink {
  readonly href: string;
  readonly rel: string;
  readonly type?: string;
  readonly title?: string;
}

export interface StacAsset {
  readonly href: string;
  readonly type?: string;
  readonly title?: string;
  /** Standard roles: "data", "overview", "thumbnail", "metadata" */
  readonly roles?: readonly string[];
}

export interface StacItemProperties {
  /** ISO 8601 datetime string, or null when start_datetime/end_datetime are used. */
  readonly datetime: string | null;
  readonly start_datetime?: string;
  readonly end_datetime?: string;
  readonly [key: string]: unknown;
}

export interface StacItem {
  readonly type: 'Feature';
  readonly stac_version: string;
  readonly id: string;
  /** Bounding box: [west, south, east, north] in WGS-84 degrees. */
  readonly bbox: readonly [number, number, number, number];
  readonly geometry: {
    readonly type: string;
    readonly coordinates: unknown;
  };
  readonly properties: StacItemProperties;
  readonly assets: Readonly<Record<string, StacAsset>>;
  readonly links: readonly StacLink[];
  readonly collection?: string;
}

export interface StacExtent {
  readonly spatial: {
    /** At least one bbox: [west, south, east, north]. First entry is the overall extent. */
    readonly bbox: readonly (readonly [number, number, number, number])[];
  };
  readonly temporal: {
    /** Intervals as [start, end] pairs; null means open-ended. */
    readonly interval: readonly (readonly [string | null, string | null])[];
  };
}

export interface StacCollection {
  readonly type: 'Collection';
  readonly stac_version: string;
  readonly id: string;
  readonly title?: string;
  readonly description: string;
  readonly license: string;
  readonly extent: StacExtent;
  readonly links: readonly StacLink[];
  readonly assets?: Readonly<Record<string, StacAsset>>;
}

/** Paged GeoJSON FeatureCollection returned by /collections/{id}/items */
export interface StacItemCollection {
  readonly type: 'FeatureCollection';
  readonly features: readonly StacItem[];
  readonly links: readonly StacLink[];
  readonly numberMatched?: number;
  readonly numberReturned?: number;
}
