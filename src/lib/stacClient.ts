/**
 * Pure STAC API client — no React, no deck.gl, no MapLibre imports.
 *
 * Framework-agnostic so this logic can be tested in Node, reused in a
 * non-React script, or ported to a different UI framework without changes.
 * This mirrors the VEDA "talk to the API" modules in us-fire-events-tool.
 *
 * Verified contract (openveda.cloud, 2025-05-26):
 *   GET /api/stac/collections/no2-monthly/items?limit=N
 *   → FeatureCollection, newest item first
 *   Item IDs: OMI_trno2_0.10x0.10_YYYYMM_Col3_V4.nc
 *   properties.datetime = null; uses start_datetime / end_datetime
 *   assets: { cog_default: { href: "s3://..." }, rendered_preview: {...} }
 */
import type { StacItem, StacItemCollection } from '../types/stac';

// ---------------------------------------------------------------------------
// Boundary parser — turns `unknown` into a typed StacItemCollection or throws.
// Catches the most common API shape mismatches at the boundary rather than
// letting a missing field surface as a silent undefined deep in the renderer.
// ---------------------------------------------------------------------------

function parseStacItemCollection(data: unknown, url: string): StacItemCollection {
  if (
    typeof data !== 'object' ||
    data === null ||
    !('type' in data) ||
    !('features' in data) ||
    !Array.isArray((data as Record<string, unknown>).features)
  ) {
    throw new Error(
      `Unexpected STAC response shape from ${url}. ` +
      `Expected GeoJSON FeatureCollection, got: ${JSON.stringify(data).slice(0, 120)}`,
    );
  }
  return data as StacItemCollection;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Returns the single most recent STAC item in the given collection.
 *
 * "Most recent" = first item in the default ordering (newest-first) from
 * the STAC items endpoint. Time selection (Phase 7) will pass a `datetime`
 * filter to get a different item — this function accepts that filter as an
 * optional `datetime` range string (ISO 8601 interval, e.g. "2022-06-01/2022-06-30").
 */
export async function fetchLatestItem(
  collectionId: string,
  stacApiUrl: string,
  options: { datetime?: string; signal?: AbortSignal } = {},
): Promise<StacItem> {
  const params = new URLSearchParams({ limit: '1' });
  if (options.datetime) params.set('datetime', options.datetime);

  const url = `${stacApiUrl}/collections/${encodeURIComponent(collectionId)}/items?${params.toString()}`;
  const res = await fetch(url, { signal: options.signal });

  if (!res.ok) {
    throw new Error(`STAC request failed: HTTP ${res.status} — ${url}`);
  }

  const data: unknown = await res.json();
  const collection = parseStacItemCollection(data, url);

  const first = collection.features[0];
  if (first === undefined) {
    throw new Error(`No items found in STAC collection "${collectionId}" (url: ${url})`);
  }
  return first;
}

/**
 * Returns up to `limit` items from a collection, in the API's default order
 * (newest-first for no2-monthly).
 *
 * Phase 7 uses this to populate the time-slider. A single large-limit request
 * is adequate for a collection with ~200 monthly items. Phase 8 can add
 * cursor-based pagination if the collection grows beyond `limit`.
 */
export async function fetchItems(
  collectionId: string,
  stacApiUrl: string,
  options: { limit?: number; signal?: AbortSignal } = {},
): Promise<StacItemCollection> {
  const { limit = 500, signal } = options;
  const params = new URLSearchParams({ limit: String(limit) });
  const url = `${stacApiUrl}/collections/${encodeURIComponent(collectionId)}/items?${params.toString()}`;
  const res = await fetch(url, { signal });

  if (!res.ok) {
    throw new Error(`STAC request failed: HTTP ${res.status} — ${url}`);
  }

  const data: unknown = await res.json();
  return parseStacItemCollection(data, url);
}
