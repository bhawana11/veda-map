import { useState, useCallback } from 'react';
import type { ViewState } from '../types/viewState';
import { INITIAL_VIEW_STATE } from '../constants/defaults';

interface UseViewStateReturn {
  /** Current camera position, mirrored from MapLibre on every moveend event. */
  viewState: ViewState;
  /**
   * Stable callback for MapView to push camera updates into React state.
   * Only MapLibre (via MapView) should call this — React must not push it
   * back into MapLibre, or you get a feedback loop.
   */
  updateViewState: (vs: ViewState) => void;
}

/**
 * Holds the current map camera as React state.
 *
 * MapLibre is the authority — it writes here on user gesture via the
 * `updateViewState` callback. React state is a read-only mirror: other
 * components (deck.gl in Phase 4, time controls in Phase 7) subscribe to
 * `viewState` without touching the map instance directly.
 *
 * The hook initialises from INITIAL_VIEW_STATE so the value is never
 * undefined; consumers can always read a complete ViewState object.
 */
export function useViewState(): UseViewStateReturn {
  const [viewState, setViewState] = useState<ViewState>(INITIAL_VIEW_STATE);

  // useCallback gives updateViewState a stable identity across re-renders.
  // MapView stores it in a ref, so stability here is belt-and-suspenders —
  // but it also makes the contract explicit: this function never changes.
  const updateViewState = useCallback((vs: ViewState) => {
    setViewState(vs);
  }, []);

  return { viewState, updateViewState };
}
