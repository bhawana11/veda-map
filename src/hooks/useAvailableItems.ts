import { useState, useEffect } from 'react';
import type { StacItem } from '../types/stac';
import { fetchItems } from '../lib/stacClient';
import { NO2_COLLECTION_ID } from '../constants/defaults';
import { STAC_API_URL } from '../constants/endpoints';

export interface AvailableItemsState {
  /** Available months, sorted oldest-first for left-to-right time-slider display. */
  items: readonly StacItem[];
  loading: boolean;
  error: Error | null;
}

/**
 * Fetches the full list of STAC items for the NO₂ collection once on mount.
 *
 * The API returns items newest-first; we reverse to oldest-first so the time
 * slider reads left (past) → right (present), matching temporal intuition.
 *
 * Phase 8 note: if the collection exceeds 500 items, add cursor pagination here.
 */
export function useAvailableItems(): AvailableItemsState {
  const [state, setState] = useState<AvailableItemsState>({
    items: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        const collection = await fetchItems(NO2_COLLECTION_ID, STAC_API_URL, {
          signal: controller.signal,
        });

        // Reverse so index 0 = oldest month, last index = most recent month.
        const sorted = [...collection.features].reverse();
        setState({ items: sorted, loading: false, error: null });
      } catch (err) {
        if (controller.signal.aborted) return;
        setState({
          items: [],
          loading: false,
          error: err instanceof Error ? err : new Error(String(err)),
        });
      }
    })();

    return () => {
      controller.abort();
    };
  }, []);

  return state;
}
