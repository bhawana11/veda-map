import type { ViewState, ZoomBounds } from '../types/viewState';

// ---------------------------------------------------------------------------
// Camera / View State
// ---------------------------------------------------------------------------

/**
 * Opening camera position for the map.
 *
 * Why config, not a literal in the MapLibre init: Phase 4 will initialise
 * both MapLibre and deck.gl from this single object. If it lived as two
 * separate literals (one per renderer), they'd drift apart the first time
 * someone tweaks the default zoom. One source → both renderers stay in sync.
 *
 * Center rationale: 20°E / 30°N places the three major NO₂ hotspot clusters
 * — East Asia (China/Korea/Japan industrial belt), the European Rhine-Ruhr-Po
 * corridor, and the US Northeast megalopolis — within one or two pans at
 * zoom 2.5. No hotspot region is clipped at the edge of a 1920-wide viewport.
 *
 * pitch: 0 is mandatory for raster overlays; any tilt causes pixel-level
 * misalignment between the tile grid and the basemap at high zoom.
 */
export const INITIAL_VIEW_STATE: ViewState = {
  longitude: 20,
  latitude: 30,
  zoom: 2.5,
  pitch: 0,
  bearing: 0,
} as const;

/**
 * Zoom constraints for the map instance.
 *
 * minZoom 1: prevents the repeated-world artifact visible at zoom 0.
 * maxZoom 12: no2-monthly is a monthly aggregate resampled from ~7 km
 *   Sentinel-5P pixels. Zooming past 10–12 reveals upscaled pixel blocks
 *   with no additional scientific information.
 */
export const ZOOM_BOUNDS: ZoomBounds = {
  minZoom: 1,
  maxZoom: 12,
} as const;

// ---------------------------------------------------------------------------
// NO₂ Layer — TiTiler request parameters
// ---------------------------------------------------------------------------
// Every value here maps 1-to-1 to a query parameter in the TiTiler tilejson
// request built in Phase 5. They are declared as separate named constants
// (not one big object) so tree-shaking can drop unused ones and so Phase 7's
// UI sliders can import exactly the field they control without importing the
// full config blob.

/** VEDA STAC collection for Sentinel-5P monthly NO₂ tropospheric column. */
export const NO2_COLLECTION_ID = 'no2-monthly' as const;

/**
 * Asset key for the Cloud-Optimized GeoTIFF data band within each STAC item.
 * Passed as the `assets` query param to TiTiler's tile and tilejson endpoints.
 */
export const NO2_ASSET_KEY = 'cog_default' as const;

/**
 * OGC Two Dimensional Tile Matrix Set identifier.
 * WebMercatorQuad is the standard Web Mercator grid (EPSG:3857) used by
 * MapLibre's default projection; switching to WGS1984Quad would require
 * re-projecting the basemap as well.
 */
export const NO2_TILE_MATRIX_SET = 'WebMercatorQuad' as const;

/**
 * Matplotlib-compatible colormap name accepted by TiTiler's `colormap_name`
 * query parameter. `rdbu_r` (Red-Blue diverging, reversed) maps low NO₂ to
 * blue and high NO₂ to red — matching VEDA's published visualisation convention
 * and providing a clear perceptual separation between clean and polluted air.
 */
export const NO2_COLORMAP = 'rdbu_r' as const;

/**
 * Data value range mapped onto the colormap extremes: [min, max].
 * Units: molecules · cm⁻² (Sentinel-5P L3 tropospheric column NO₂).
 *
 * Empirically derived from TiTiler /statistics for June 2022 (representative
 * peak-season month): p2 ≈ 0, p98 ≈ 1.99 × 10¹⁵ mol/cm².
 * Rounded down to 1.5 × 10¹⁵ to keep major hotspots (China, Europe, US NE)
 * fully saturated-red while preserving mid-range colour gradation.
 *
 * 0       → background / clean ocean air
 * 1.5e15  → heavily polluted urban/industrial corridor
 */
export const NO2_RESCALE: readonly [number, number] = [0, 1.5e15] as const;

/**
 * Layer opacity (0 = transparent, 1 = opaque).
 * 0.85 lets the basemap road network show through the plume, helping users
 * orient within NO₂ hotspots without losing the data signal.
 */
export const NO2_OPACITY = 0.85 as const;

/**
 * Physical unit for the NO₂ column amount, displayed in the legend.
 * "mol/cm²" is the conventional shorthand for "molecules per square centimetre".
 */
export const NO2_UNITS = 'mol/cm²' as const;

/**
 * CSS linear-gradient that approximates the rdbu_r colormap over [min, max].
 *
 * Color stops derived from the 5-class ColorBrewer RdBu palette, reversed:
 *   #0571B0 (dark blue  = low / clean)
 *   #92C5DE (light blue = below-mid)
 *   #F7F7F7 (near white = mid)
 *   #F4A582 (light red  = above-mid)
 *   #CA0020 (dark red   = high / polluted)
 *
 * This string is the canonical visual representation of the colormap in use.
 * If NO2_COLORMAP is ever changed, update this constant in the same commit so
 * the legend can never misrepresent the rendered tiles.
 */
export const NO2_COLORMAP_CSS =
  'linear-gradient(to right, #0571B0, #92C5DE, #F7F7F7, #F4A582, #CA0020)' as const;
