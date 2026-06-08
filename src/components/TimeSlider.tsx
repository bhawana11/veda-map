/**
 * Presentational component: horizontal time slider over available STAC items.
 *
 * Accepts the full sorted item list and the currently selected item ID, emits
 * the selected item ID upward on change. Has no knowledge of STAC fetching,
 * tilejson, or deck.gl — it is purely a controlled input over an array index.
 *
 * Teaching note on why the slider works the way it does:
 *   Changing the slider does NOT modify the tile URL. It changes selectedItemId
 *   in useAppState → useTileJson fires a new tilejson request for that item →
 *   the TiTiler path includes a different item ID → TiTiler reads a different
 *   COG → different XYZ tile template → new tiles load. Time is a STAC concern,
 *   not a tiling concern. The tile URL is derived from the item; it never carries
 *   a date parameter of its own.
 */
import type { StacItem } from '../types/stac';
import { formatMonthLabel, stacItemDate } from '../lib/dateUtils';

interface TimeSliderProps {
  /** Available months, sorted oldest-first. Must be non-empty before rendering. */
  items: readonly StacItem[];
  /** Currently selected STAC item ID, or null while items are loading. */
  selectedItemId: string | null;
  /** Called with the item ID of the newly selected month. */
  onSelect: (itemId: string) => void;
}

export default function TimeSlider({
  items,
  selectedItemId,
  onSelect,
}: TimeSliderProps) {
  const maxIndex = items.length - 1;

  // Map the selected item ID to its slider position. Fall back to the last
  // (most recent) index if the ID isn't found, so the slider always has a
  // valid position.
  const rawIndex = items.findIndex((item) => item.id === selectedItemId);
  const selectedIndex = rawIndex === -1 ? maxIndex : rawIndex;

  const selectedItem = items[selectedIndex];
  const selectedDate = selectedItem
    ? stacItemDate(selectedItem.properties)
    : null;
  const selectedLabel = selectedDate ? formatMonthLabel(selectedDate) : '—';

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const idx = parseInt(e.currentTarget.value, 10);
    const item = items[idx];
    if (item !== undefined) {
      onSelect(item.id);
    }
  }

  return (
    <div className="time-slider">
      <div className="time-slider-header">
        <span className="time-slider-label">Time</span>
        <span className="time-slider-selected">{selectedLabel}</span>
      </div>
      <div className="time-slider-track">
        <span className="time-slider-bound">{formatBound(items[0])}</span>
        <input
          type="range"
          className="time-slider-input"
          min={0}
          max={maxIndex}
          step={1}
          value={selectedIndex}
          onChange={handleChange}
          aria-label={`Select month: ${selectedLabel}`}
          aria-valuetext={selectedLabel}
        />
        <span className="time-slider-bound">{formatBound(items[maxIndex])}</span>
      </div>
    </div>
  );
}

function formatBound(item: StacItem | undefined): string {
  if (item === undefined) return '';
  const date = stacItemDate(item.properties);
  return date ? formatMonthLabel(date) : '';
}
