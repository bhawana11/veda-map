/**
 * Factory for the NO₂ TileLayer.
 *
 * Chosen rendering path: TileLayer<ImageBitmap> + BitmapLayer sub-layer.
 *   - getTileData fetches each tile as an ImageBitmap (no extra parsing).
 *   - renderSubLayers wraps it in a BitmapLayer with the correct geographic bounds.
 *   - TiTiler PNG tiles are RGBA (color_type=6) — nodata pixels are already
 *     alpha=0, so BitmapLayer renders them fully transparent at no extra cost.
 *
 * Bounds mapping:
 *   GeoBoundingBox  = { west, north, east, south }   (deck.gl tile bbox)
 *   BitmapBoundingBox = [left, bottom, right, top]   (BitmapLayer bounds)
 *   → [west, south, east, north]
 */
import { TileLayer } from '@deck.gl/geo-layers';
import { BitmapLayer } from '@deck.gl/layers';
import type { TileLayerProps } from '@deck.gl/geo-layers';
import type { BitmapBoundingBox } from '@deck.gl/layers';
import type { GeoBoundingBox } from '@deck.gl/geo-layers';
import type { _Tile2DHeader as Tile2DHeader } from '@deck.gl/geo-layers';
import type { Layer, LayersList } from '@deck.gl/core';

export interface NO2RasterLayerParams {
  /** XYZ tile URL template from TileJSON, e.g. "https://…/tiles/{z}/{x}/{y}@1x?…" */
  tileUrl: string;
  minzoom: number;
  maxzoom: number;
  opacity: number;
}

/**
 * Creates a deck.gl TileLayer that streams NO₂ raster tiles from TiTiler.
 *
 * Returns a fully configured layer ready to pass to MapboxOverlay.setProps().
 * Calling this function multiple times (e.g. when tileUrl changes) returns a
 * new layer instance — deck.gl reconciles via the stable `id` prop.
 */
export function createNO2RasterLayer(params: NO2RasterLayerParams): TileLayer<ImageBitmap> {
  const { tileUrl, minzoom, maxzoom, opacity } = params;

  return new TileLayer<ImageBitmap>({
    id: 'no2-raster',
    data: tileUrl,
    minZoom: minzoom,
    maxZoom: maxzoom,
    tileSize: 256,

    getTileData: async (tile): Promise<ImageBitmap> => {
      const res = await fetch(tile.url ?? '', { signal: tile.signal ?? undefined });
      if (!res.ok) {
        throw new Error(`Tile fetch failed: HTTP ${res.status} for ${tile.url ?? ''}`);
      }
      const blob = await res.blob();
      return createImageBitmap(blob);
    },

    renderSubLayers: (
      props: TileLayerProps<ImageBitmap> & {
        id: string;
        data: ImageBitmap;
        _offset: number;
        tile: Tile2DHeader<ImageBitmap>;
      },
    ): Layer | null | LayersList => {
      const { data, tile } = props;
      if (!data) return null;

      const { bbox } = tile;
      // bbox is GeoBoundingBox for geographic (Web Mercator) tile layers
      const { west, south, east, north } = bbox as GeoBoundingBox;
      const bounds: BitmapBoundingBox = [west, south, east, north];

      return new BitmapLayer({
        id: props.id,
        image: data,
        bounds,
        opacity,
        // TiTiler tiles are RGBA — transparent pixels need no special handling.
        // Explicitly set transparentColor to [0,0,0,0] (the default) to document intent.
        transparentColor: [0, 0, 0, 0],
        desaturate: 0,
      });
    },
  });
}
