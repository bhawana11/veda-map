import { useEffect, useRef } from 'react';
import { MapLibreMap } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { MapboxOverlay } from '@deck.gl/mapbox';
import { ScatterplotLayer } from '@deck.gl/layers';
import type { LayersList } from '@deck.gl/core';
import type { ViewState } from '../types/viewState';
import { BASEMAP_STYLE_URL } from '../constants/basemap';
import { INITIAL_VIEW_STATE, ZOOM_BOUNDS } from '../constants/defaults';
import { DEBUG_SYNC, DEBUG_SYNC_DOTS } from '../constants/debug';

interface MapViewProps {
  /** Called once on every moveend with the camera's new resting position. */
  onViewStateChange: (vs: ViewState) => void;
  /** deck.gl layers to render above the basemap. Re-renders when this reference changes. */
  layers?: LayersList;
}

// ---------------------------------------------------------------------------
// Debug layer builder
// ---------------------------------------------------------------------------
// Returns an empty array when DEBUG_SYNC is false, so the overlay exists but
// is invisible and has no rendering cost. Phase 5 replaces this function with
// one that builds the real TileLayer from a fetched tile URL.

type DebugDot = { position: readonly [number, number, number] };

function buildDebugLayers(): LayersList {
  if (!DEBUG_SYNC) return [];
  return [
    new ScatterplotLayer<DebugDot>({
      id: 'debug-sync',
      data: DEBUG_SYNC_DOTS.map(([lng, lat]) => ({
        position: [lng, lat, 0] as [number, number, number],
      })),
      getPosition: (d) => d.position,
      // Large enough to be clearly visible at the opening zoom (2.5),
      // small enough not to obscure the geographic context.
      getRadius: 80_000,
      radiusUnits: 'meters',
      // radiusMinPixels ensures the dot is still visible if the user zooms out.
      radiusMinPixels: 6,
      getFillColor: [255, 0, 128, 210],
      stroked: false,
      pickable: false,
    }),
  ];
}

// ---------------------------------------------------------------------------
// MapView component
// ---------------------------------------------------------------------------

/**
 * Owns the MapLibre instance and the deck.gl MapboxOverlay lifecycle.
 *
 * Design rules that must not be broken:
 *
 * 1. Both the map and the overlay are created exactly once (guarded by refs
 *    + a single useEffect with [] deps).
 * 2. Cleanup calls overlay.finalize() then map.remove() so StrictMode's
 *    double-invoke leaves exactly one map and one overlay, no leaks.
 * 3. React state is written to (via onViewStateChange), never read from.
 *    The map drives the camera; React only mirrors it.
 * 4. The overlay's layers are updated via overlay.setProps() — never by
 *    re-creating the overlay. Phase 5 will add a useEffect([tileUrl]) that
 *    calls overlayRef.current?.setProps({ layers: buildDataLayers(tileUrl) }).
 * 5. All coordinates, style URLs, and flags come from constants/. Zero
 *    literals in this file.
 */
export default function MapView({ onViewStateChange, layers }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const overlayRef = useRef<MapboxOverlay | null>(null);

  // Stable callback ref — see Phase 3 notes for the full explanation.
  const callbackRef = useRef(onViewStateChange);
  useEffect(() => {
    callbackRef.current = onViewStateChange;
  });

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    // ── Map ──────────────────────────────────────────────────────────────
    const map = new MapLibreMap({
      container: containerRef.current,
      style: BASEMAP_STYLE_URL,
      center: [INITIAL_VIEW_STATE.longitude, INITIAL_VIEW_STATE.latitude],
      zoom: INITIAL_VIEW_STATE.zoom,
      pitch: INITIAL_VIEW_STATE.pitch,
      bearing: INITIAL_VIEW_STATE.bearing,
      minZoom: ZOOM_BOUNDS.minZoom,
      maxZoom: ZOOM_BOUNDS.maxZoom,
    });

    mapRef.current = map;

    // ── deck.gl overlay ──────────────────────────────────────────────────
    // MapboxOverlay implements MapLibre's IControl interface. Adding it via
    // map.addControl() lets deck.gl subscribe to the map's render cycle and
    // read the camera via standard public MapLibre APIs (getCenter, getZoom,
    // getBearing, getPitch). No manual view-state copying required.
    //
    // interleaved: false → overlaid mode. deck.gl renders on its own canvas
    // positioned absolutely on top of MapLibre's canvas. All deck.gl layers
    // appear above all MapLibre layers. For a raster overlay this is correct;
    // if we later need labels on top of the raster, switch to interleaved: true
    // (see teaching notes).
    const overlay = new MapboxOverlay({
      interleaved: false,
      layers: buildDebugLayers(),
    });

    map.addControl(overlay);
    overlayRef.current = overlay;

    // ── Camera mirror ────────────────────────────────────────────────────
    map.on('moveend', () => {
      const center = map.getCenter();
      callbackRef.current({
        longitude: center.lng,
        latitude: center.lat,
        zoom: map.getZoom(),
        pitch: map.getPitch(),
        bearing: map.getBearing(),
      });
    });

    // ── Cleanup (StrictMode-safe) ─────────────────────────────────────────
    // Order matters: finalize the overlay first (removes it from the map and
    // tears down the Deck WebGL context), then remove the map itself.
    // map.remove() would also call onRemove() on remaining controls, but
    // being explicit here makes the teardown sequence readable and deterministic.
    return () => {
      overlay.finalize();
      overlayRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- intentional one-time init

  // Push new layers into the already-mounted overlay whenever the prop changes.
  // Debug layers are always prepended so they are independent of data loading.
  useEffect(() => {
    overlayRef.current?.setProps({
      layers: [...buildDebugLayers(), ...(layers ?? [])],
    });
  }, [layers]);

  return <div ref={containerRef} className="map-container" />;
}
