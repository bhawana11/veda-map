import { STAC_API_URL, RASTER_API_URL } from '../constants/endpoints';
import { BASEMAP_STYLE_URL } from '../constants/basemap';
import {
  NO2_COLLECTION_ID,
  NO2_ASSET_KEY,
  NO2_TILE_MATRIX_SET,
  NO2_COLORMAP,
  NO2_RESCALE,
} from '../constants/defaults';

export class ConfigError extends Error {
  constructor(field: string, reason: string) {
    super(`[veda-map] Config invalid — ${field}: ${reason}`);
    this.name = 'ConfigError';
  }
}

/** Throws ConfigError if `value` is not a syntactically valid http(s) URL. */
export function assertValidUrl(value: string, field: string): void {
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new ConfigError(field, `"${value}" is not a valid URL`);
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new ConfigError(field, `must use http(s), got protocol "${parsed.protocol}"`);
  }
}

/** Throws ConfigError if `value` is blank or whitespace-only. */
export function assertNonEmpty(value: string, field: string): void {
  if (!value.trim()) {
    throw new ConfigError(field, 'must not be empty or whitespace');
  }
}

/** Throws ConfigError if the rescale tuple's min is not strictly less than max. */
export function assertRescaleRange(
  range: readonly [number, number],
  field: string,
): void {
  if (range[0] >= range[1]) {
    throw new ConfigError(
      field,
      `min (${range[0]}) must be strictly less than max (${range[1]})`,
    );
  }
}

/**
 * Validates all required config at application startup.
 *
 * Call once in App.tsx before rendering. Throws a ConfigError with an
 * actionable message if any URL is malformed or any required string is
 * absent, so misconfiguration surfaces as an explicit error at boot
 * rather than as a blank map at runtime.
 */
export function validateConfig(): void {
  assertValidUrl(STAC_API_URL, 'STAC_API_URL');
  assertValidUrl(RASTER_API_URL, 'RASTER_API_URL');
  assertValidUrl(BASEMAP_STYLE_URL, 'BASEMAP_STYLE_URL');

  assertNonEmpty(NO2_COLLECTION_ID, 'NO2_COLLECTION_ID');
  assertNonEmpty(NO2_ASSET_KEY, 'NO2_ASSET_KEY');
  assertNonEmpty(NO2_TILE_MATRIX_SET, 'NO2_TILE_MATRIX_SET');
  assertNonEmpty(NO2_COLORMAP, 'NO2_COLORMAP');

  assertRescaleRange(NO2_RESCALE, 'NO2_RESCALE');
}
