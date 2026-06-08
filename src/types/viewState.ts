/**
 * Shared camera/viewport contract for MapLibre and deck.gl.
 *
 * Why we own this type rather than importing from either renderer:
 * MapLibre's `MapOptions.center/zoom` and deck.gl's `viewState` both accept
 * this exact shape. By defining it here — before either library is installed —
 * Phase 4 can prove that one object satisfies both renderers without any
 * conversion layer. Changing it here propagates the constraint everywhere.
 */

export interface ViewState {
  readonly longitude: number;
  readonly latitude: number;
  readonly zoom: number;
  /** Tilt in degrees. Keep at 0 for raster overlays; non-zero distorts pixel alignment. */
  readonly pitch: number;
  /** Clockwise rotation from north in degrees. */
  readonly bearing: number;
}

export interface ZoomBounds {
  readonly minZoom: number;
  readonly maxZoom: number;
}
