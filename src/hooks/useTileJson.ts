import { useState, useEffect } from 'react';
import type { TileJSON } from '../types/tilejson';
import { fetchTilejson, extractTileUrl } from '../lib/titiler';
import {
  NO2_COLLECTION_ID,
  NO2_ASSET_KEY,
  NO2_TILE_MATRIX_SET,
  NO2_COLORMAP,
  NO2_RESCALE,
  ZOOM_BOUNDS,
} from '../constants/defaults';
import { RASTER_API_URL } from '../constants/endpoints';

export interface TileJsonState {
  /** XYZ tile template ready to pass to TileLayer. Null while loading or on error. */
  tileUrl: string | null;
  /**
   * Data bounds from TileJSON: [west, south, east, north].
   * Null if TileJSON omits bounds (global coverage implied).
   */
  bounds: readonly [number, number, number, number] | null;
  minzoom: number;
  /** Capped at ZOOM_BOUNDS.maxZoom so we never request tiles beyond what MapLibre renders. */
  maxzoom: number;
  loading: boolean;
  error: Error | null;
}

/**
 * How long to wait after the last itemId change before firing the tilejson
 * fetch. Prevents a request per intermediate slider position during rapid drag.
 * 300 ms is imperceptible after release but eliminates storms during movement.
 */
const DEBOUNCE_MS = 300;

/**
 * Fetches the TiTiler tilejson for a specific STAC item ID.
 *
 * Design decisions:
 *
 * 1. The hook accepts an explicit itemId rather than fetching the latest item
 *    itself (as Phase 5/6 did). The "which item" decision belongs to the state
 *    owner (useAppState in App.tsx); this hook is responsible only for
 *    translating an item ID into a tile URL.
 *
 * 2. Debounce: rapid itemId changes (e.g. slider drag) schedule a single fetch
 *    after DEBOUNCE_MS of silence. The useEffect cleanup cancels both the timer
 *    and any in-flight request so only the settled value fires.
 *
 * 3. Race safety: each effect run gets its own AbortController. If itemId
 *    changes while a fetch is in flight, the cleanup aborts the stale request
 *    before the new effect starts — old tiles can never overwrite new ones.
 *
 * 4. Toggle / opacity changes do NOT reach this hook. Those values live in
 *    useAppState and flow into useMemo(layers) in App.tsx without touching
 *    useTileJson at all, so no STAC or tilejson request fires on toggle/opacity.
 */
export function useTileJson(itemId: string | null): TileJsonState {
  const [state, setState] = useState<TileJsonState>({
    tileUrl: null,
    bounds: null,
    minzoom: 0,
    maxzoom: ZOOM_BOUNDS.maxZoom,
    loading: false, // no fetch until itemId is provided
    error: null,
  });

  useEffect(() => {
    if (!itemId) return;

    // Signal loading immediately (before debounce) so the UI can respond.
    setState((prev) => ({ ...prev, loading: true, error: null }));

    const controller = new AbortController();
    const { signal } = controller;

    const timer = window.setTimeout(async () => {
      try {
        const tilejson: TileJSON = await fetchTilejson(
          {
            collectionId: NO2_COLLECTION_ID,
            itemId,
            tileMatrixSetId: NO2_TILE_MATRIX_SET,
            assets: NO2_ASSET_KEY,
            colormapName: NO2_COLORMAP,
            rescale: NO2_RESCALE,
            rasterApiUrl: RASTER_API_URL,
          },
          signal,
        );

        setState({
          tileUrl: extractTileUrl(tilejson),
          bounds: tilejson.bounds ?? null,
          minzoom: tilejson.minzoom,
          maxzoom: Math.min(tilejson.maxzoom, ZOOM_BOUNDS.maxZoom),
          loading: false,
          error: null,
        });
      } catch (err) {
        if (signal.aborted) return; // stale request — discard
        setState({
          tileUrl: null,
          bounds: null,
          minzoom: 0,
          maxzoom: ZOOM_BOUNDS.maxZoom,
          loading: false,
          error: err instanceof Error ? err : new Error(String(err)),
        });
      }
    }, DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer); // cancel pending debounce
      controller.abort(); // cancel in-flight fetch
    };
  }, [itemId]);

  return state;
}
