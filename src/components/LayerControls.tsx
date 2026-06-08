/**
 * Presentational component: layer visibility toggle + opacity slider.
 *
 * This component has no state, no fetching, and no deck.gl/MapLibre imports.
 * It receives current values and stable callbacks from the state owner (App.tsx
 * via useAppState) and emits events upward. The map never re-renders because of
 * this component — only the layers array re-derives in App.tsx.
 */

interface LayerControlsProps {
  visible: boolean;
  opacity: number;
  onVisibleChange: (v: boolean) => void;
  onOpacityChange: (v: number) => void;
}

export default function LayerControls({
  visible,
  opacity,
  onVisibleChange,
  onOpacityChange,
}: LayerControlsProps) {
  return (
    <div className="layer-controls">
      <label className="control-row">
        <input
          type="checkbox"
          checked={visible}
          onChange={(e) => onVisibleChange(e.currentTarget.checked)}
        />
        <span>NO₂ Layer</span>
      </label>

      <label className="control-row">
        <span>Opacity</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={opacity}
          disabled={!visible}
          onChange={(e) => onOpacityChange(parseFloat(e.currentTarget.value))}
          aria-label="Layer opacity"
        />
        <span className="control-value">{Math.round(opacity * 100)}%</span>
      </label>
    </div>
  );
}
