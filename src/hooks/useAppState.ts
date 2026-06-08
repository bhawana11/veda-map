import { useState, useCallback } from 'react';
import { NO2_OPACITY } from '../constants/defaults';

export interface AppState {
  /** Whether the NO₂ layer is rendered. Hiding does not tear down the overlay. */
  layerVisible: boolean;
  /** Blend factor for the NO₂ layer: 0 = invisible, 1 = opaque. */
  opacity: number;
  /**
   * STAC item ID whose tilejson is currently loaded. Null before the available-
   * items list resolves; App.tsx initialises this from the list's latest entry.
   */
  selectedItemId: string | null;
}

export interface AppStateActions {
  setLayerVisible: (v: boolean) => void;
  setOpacity: (v: number) => void;
  setSelectedItemId: (id: string) => void;
}

/**
 * Single owner of all user-driven interaction state.
 *
 * This hook is intentionally thin — it holds state and exposes stable setters.
 * Derived values (the layers array, the tilejson URL) live as useMemo / hooks
 * in App.tsx, computed from this state, not stored here. One writer, many readers.
 */
export function useAppState(): AppState & AppStateActions {
  const [layerVisible, setLayerVisible] = useState(true);
  const [opacity, setOpacity] = useState<number>(NO2_OPACITY);
  const [selectedItemId, setSelectedItemIdRaw] = useState<string | null>(null);

  // useCallback gives stable identities so they don't needlessly re-trigger
  // effects in child components that receive them as props.
  const setSelectedItemId = useCallback((id: string) => {
    setSelectedItemIdRaw(id);
  }, []);

  return {
    layerVisible,
    opacity,
    selectedItemId,
    setLayerVisible,
    setOpacity,
    setSelectedItemId,
  };
}
