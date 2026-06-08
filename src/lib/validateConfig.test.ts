import { describe, it, expect } from 'vitest';
import {
  assertValidUrl,
  assertNonEmpty,
  assertRescaleRange,
  validateConfig,
  ConfigError,
} from './validateConfig';

describe('assertValidUrl', () => {
  it('accepts a well-formed https URL', () => {
    expect(() =>
      assertValidUrl('https://openveda.cloud/api/stac', 'STAC_API_URL'),
    ).not.toThrow();
  });

  it('accepts a well-formed http URL', () => {
    expect(() =>
      assertValidUrl('http://localhost:8080/api', 'DEV_URL'),
    ).not.toThrow();
  });

  it('throws ConfigError for a completely malformed URL', () => {
    expect(() =>
      assertValidUrl('not-a-url', 'BAD_FIELD'),
    ).toThrow(ConfigError);
  });

  it('throws ConfigError for a URL missing the scheme', () => {
    expect(() =>
      assertValidUrl('openveda.cloud/api/stac', 'BAD_FIELD'),
    ).toThrow(ConfigError);
  });

  it('throws ConfigError for a non-http(s) scheme', () => {
    expect(() =>
      assertValidUrl('ftp://openveda.cloud/api', 'BAD_FIELD'),
    ).toThrow(ConfigError);
  });

  it('includes the field name in the error message', () => {
    expect(() =>
      assertValidUrl('bad-url', 'MY_FIELD'),
    ).toThrow(/MY_FIELD/);
  });
});

describe('assertNonEmpty', () => {
  it('accepts a non-empty string', () => {
    expect(() => assertNonEmpty('no2-monthly', 'COLLECTION_ID')).not.toThrow();
  });

  it('throws ConfigError for an empty string', () => {
    expect(() => assertNonEmpty('', 'COLLECTION_ID')).toThrow(ConfigError);
  });

  it('throws ConfigError for a whitespace-only string', () => {
    expect(() => assertNonEmpty('   ', 'COLLECTION_ID')).toThrow(ConfigError);
  });
});

describe('assertRescaleRange', () => {
  it('accepts a valid [min, max] tuple', () => {
    expect(() =>
      assertRescaleRange([0, 1.5e15], 'NO2_RESCALE'),
    ).not.toThrow();
  });

  it('throws ConfigError when min equals max', () => {
    expect(() =>
      assertRescaleRange([1e15, 1e15], 'NO2_RESCALE'),
    ).toThrow(ConfigError);
  });

  it('throws ConfigError when min exceeds max', () => {
    expect(() =>
      assertRescaleRange([2e15, 1e15], 'NO2_RESCALE'),
    ).toThrow(ConfigError);
  });
});

describe('validateConfig', () => {
  it('passes without throwing for the real application config', () => {
    expect(() => validateConfig()).not.toThrow();
  });
});
