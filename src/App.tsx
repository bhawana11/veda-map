import { useEffect, useMemo } from 'react';
import { validateConfig } from './lib/validateConfig';
import { useViewState } from './hooks/useViewState';
import { useAvailableItems } from './hooks/useAvailableItems';
import { useAppState } from './hooks/useAppState';
import { useTileJson } from './hooks/useTileJson';
import { createNO2RasterLayer } from './layers/createNO2RasterLayer';
import MapView from './components/MapView';
import LayerControls from './components/LayerControls';
import Legend from './components/Legend';
import TimeSlider from './components/TimeSlider';
import type { LayersList } from '@deck.gl/core';

validateConfig();

/**
 * Application root — the single state owner for all interactive controls.
 *
 * Unidirectional flow:
 *   User gesture → control emits event → useAppState setter called →
 *   state changes → useMemo re-derives layers → MapView.layers prop updates →
 *   overlay.setProps() updates the canvas.
 *
 * Nothing flows backward: MapView does not write to useAppState; controls do
 * not touch deck.gl or MapLibre directly. The map drives the camera; controls
 * drive the layer state. Two separate, non-interfering write paths.
 */
export default function App() {
  const { updateViewState } = useViewState();

  // ── Available months ─────────────────────────────────────────────────────
  // Fetched once; sorted oldest-first for the time slider.
  const { items, loading: itemsLoading, error: itemsError } = useAvailableItems();

  // ── Interaction state ─────────────────────────────────────────────────────
  // One owner. All controls read from here and emit events back here.
  const {
    layerVisible,
    opacity,
    selectedItemId,
    setLayerVisible,
    setOpacity,
    setSelectedItemId,
  } = useAppState();

  // ── Initialise selectedItemId to the most recent item ─────────────────────
  // Items arrive asynchronously. Once the list resolves, seed the selection
  // with the latest month (last element, since list is oldest-first).
  // The `selectedItemId === null` guard ensures we only initialise once and
  // don't override a user's later selection.
  useEffect(() => {
    if (items.length > 0 && selectedItemId === null) {
      const latest = items[items.length - 1];
      if (latest !== undefined) {
        setSelectedItemId(latest.id);
      }
    }
  }, [items, selectedItemId, setSelectedItemId]);

  // ── Tile resolution ───────────────────────────────────────────────────────
  // Fetches a new tilejson only when selectedItemId changes (debounced 300 ms).
  // Toggle and opacity changes never reach this hook.
  const { tileUrl, minzoom, maxzoom, loading: tileLoading, error: tileError } =
    useTileJson(selectedItemId);

  // ── Layer derivation ──────────────────────────────────────────────────────
  // Rebuilt when: tileUrl changes (new month), opacity changes, or visibility
  // is toggled. Empty array when hidden — the overlay exists but renders nothing.
  // New STAC/tilejson fetches are NOT triggered by toggle or opacity changes.
  const layers: LayersList = useMemo(() => {
    if (!layerVisible || !tileUrl) return [];
    return [
      createNO2RasterLayer({ tileUrl, minzoom, maxzoom, opacity }),
    ];
  }, [layerVisible, tileUrl, minzoom, maxzoom, opacity]);

  const loading = itemsLoading || tileLoading;
  const error = tileError ?? itemsError;

  if (error) {
    console.error('[veda-map] Layer load error:', error);
  }

  return (
    <div className="app-root">
      <MapView onViewStateChange={updateViewState} layers={layers} />

      <div className="controls-panel">
        <div className="controls-left">
          <LayerControls
            visible={layerVisible}
            opacity={opacity}
            onVisibleChange={setLayerVisible}
            onOpacityChange={setOpacity}
          />
          <Legend />
        </div>

        {items.length > 0 && (
          <TimeSlider
            items={items}
            selectedItemId={selectedItemId}
            onSelect={setSelectedItemId}
          />
        )}
      </div>

      {loading && (
        <div className="loading-indicator" aria-live="polite">
          {tileLoading ? 'Loading tiles…' : 'Loading months…'}
        </div>
      )}
      {error && (
        <div className="error-banner" role="alert">
          {error.message}
        </div>
      )}
    </div>
  );
}
