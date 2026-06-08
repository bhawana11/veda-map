/**
 * Pure date-formatting utilities — no framework imports.
 *
 * All functions accept UTC ISO 8601 strings (the format used by STAC item
 * properties.start_datetime) and return locale-formatted strings for display.
 * The `timeZone: 'UTC'` option is required everywhere: without it, the
 * browser's local offset can shift a midnight boundary into the previous
 * month, producing a wrong label (e.g. "May 2022" for a June item).
 */

/**
 * Formats an ISO 8601 datetime string as a short month + year label.
 *
 * Examples:
 *   "2022-06-01T00:00:00Z"  →  "Jun 2022"
 *   "2005-01-01T00:00:00Z"  →  "Jan 2005"
 *
 * Returns the raw string unchanged if it cannot be parsed as a valid date,
 * so the UI always has something to render even with unexpected API data.
 */
export function formatMonthLabel(isoDate: string): string {
  const d = new Date(isoDate);
  if (isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Extracts a display-ready date string from a STAC item's properties,
 * preferring start_datetime over datetime.
 *
 * The no2-monthly collection sets datetime=null and uses start_datetime /
 * end_datetime. This helper centralises that fallback logic so callers
 * never repeat it.
 */
export function stacItemDate(props: {
  datetime: string | null;
  start_datetime?: string;
}): string | null {
  return props.start_datetime ?? props.datetime;
}
