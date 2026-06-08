/**
 * Pure TiTiler Raster API client — no React, no deck.gl, no MapLibre imports.
 *
 * Builds tilejson request URLs and extracts the tile template from the
 * response. Keeping this logic in a plain module means it can be unit-tested
 * in Node without any browser globals.
 *
 * Verified TiTiler route (openveda.cloud, 2025-05-26):
 *   GET /api/raster/collections/{coll}/items/{item}/{tms}/tilejson.json
 *       ?assets=cog_default&colormap_name=rdbu_r&rescale=0,1.5e15
 *   → TileJSON 3.0, tiles[0] contains the XYZ template with {z}/{x}/{y}
 */
import type { TileJSON } from '../types/tilejson';

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function parseTileJSON(data: unknown, url: string): TileJSON {
  if (
    typeof data !== 'object' ||
    data === null ||
    !('tiles' in data) ||
    !Array.isArray((data as Record<string, unknown>).tiles) ||
    !('minzoom' in data) ||
    !('maxzoom' in data)
  ) {
    throw new Error(
      `Unexpected TileJSON shape from ${url}. ` +
      `Expected object with tiles[], minzoom, maxzoom. Got: ${JSON.stringify(data).slice(0, 120)}`,
    );
  }
  return data as TileJSON;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export interface TilejsonUrlParams {
  collectionId: string;
  itemId: string;
  tileMatrixSetId: string;
  assets: string;
  colormapName: string;
  rescale: readonly [number, number];
  rasterApiUrl: string;
}

/**
 * Builds the TiTiler tilejson URL for a specific STAC item.
 *
 * The `rescale` tuple is serialized as "min,max" — TiTiler's documented
 * format. Scientific notation (e.g. "0,1.5e15") is accepted by the API.
 */
export function buildTilejsonUrl(params: TilejsonUrlParams): string {
  const {
    collectionId,
    itemId,
    tileMatrixSetId,
    assets,
    colormapName,
    rescale,
    rasterApiUrl,
  } = params;

  const qs = new URLSearchParams({
    assets,
    colormap_name: colormapName,
    rescale: `${rescale[0]},${rescale[1]}`,
  });

  const base = rasterApiUrl.replace(/\/$/, '');
  return (
    `${base}/collections/${encodeURIComponent(collectionId)}` +
    `/items/${encodeURIComponent(itemId)}` +
    `/${encodeURIComponent(tileMatrixSetId)}/tilejson.json` +
    `?${qs.toString()}`
  );
}

/**
 * Fetches the TileJSON for a specific STAC item from TiTiler.
 *
 * Validates the response shape at the boundary so callers receive a typed
 * object or a clear error — never an `undefined` that surfaces as blank tiles.
 */
export async function fetchTilejson(
  params: TilejsonUrlParams,
  signal?: AbortSignal,
): Promise<TileJSON> {
  const url = buildTilejsonUrl(params);
  const res = await fetch(url, { signal });

  if (!res.ok) {
    throw new Error(`TiTiler request failed: HTTP ${res.status} — ${url}`);
  }

  const data: unknown = await res.json();
  return parseTileJSON(data, url);
}

/**
 * Extracts the first tile URL template from a TileJSON response.
 *
 * TiTiler always returns at least one template. Throws if the array is empty
 * so the caller doesn't silently build a TileLayer with an undefined URL.
 */
export function extractTileUrl(tilejson: TileJSON): string {
  const first = tilejson.tiles[0];
  if (first === undefined) {
    throw new Error('TileJSON contained an empty tiles array — no tile URL to extract.');
  }
  return first;
}
