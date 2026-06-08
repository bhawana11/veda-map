/**
 * Presentational component: colormap gradient strip with min/max labels.
 *
 * The legend reads from the same typed constants (NO2_COLORMAP_CSS, NO2_RESCALE,
 * NO2_UNITS) that drive the actual tile rendering. This is the "legend as a
 * contract" principle: because the gradient CSS and the colormap_name param both
 * live in constants/defaults.ts, a colormap change in one file makes the other
 * wrong at a glance. The legend can never silently lie about what the colors mean.
 */
import { NO2_COLORMAP_CSS, NO2_RESCALE, NO2_UNITS } from '../constants/defaults';

function formatValue(n: number): string {
  if (n === 0) return '0';
  const exp = Math.floor(Math.log10(Math.abs(n)));
  const coeff = n / 10 ** exp;
  const coeffStr = parseFloat(coeff.toPrecision(2)).toString();
  return `${coeffStr}×10${toSuperscript(exp)}`;
}

function toSuperscript(n: number): string {
  return String(n)
    .split('')
    .map((ch) => ({ '0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','-':'⁻' }[ch] ?? ch))
    .join('');
}

export default function Legend() {
  const [minVal, maxVal] = NO2_RESCALE;

  return (
    <div className="legend">
      <div className="legend-title">
        NO₂ Tropospheric Column ({NO2_UNITS})
      </div>
      <div
        className="legend-gradient"
        style={{ background: NO2_COLORMAP_CSS }}
        aria-hidden="true"
      />
      <div className="legend-labels">
        <span>{formatValue(minVal)}</span>
        <span className="legend-mid-label">Low ← → High</span>
        <span>{formatValue(maxVal)}</span>
      </div>
    </div>
  );
}
