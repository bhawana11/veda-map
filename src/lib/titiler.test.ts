import { describe, it, expect } from 'vitest';
import { buildTilejsonUrl, extractTileUrl } from './titiler';
import type { TileJSON } from '../types/tilejson';

const BASE_PARAMS = {
  collectionId: 'no2-monthly',
  itemId: 'OMI_trno2_0.10x0.10_202206_Col3_V4.nc',
  tileMatrixSetId: 'WebMercatorQuad',
  assets: 'cog_default',
  colormapName: 'rdbu_r',
  rescale: [0, 1.5e15] as const,
  rasterApiUrl: 'https://openveda.cloud/api/raster',
};

describe('buildTilejsonUrl', () => {
  it('builds a well-formed tilejson URL', () => {
    const url = buildTilejsonUrl(BASE_PARAMS);
    expect(url).toContain('/collections/no2-monthly/items/');
    expect(url).toContain('/WebMercatorQuad/tilejson.json');
    expect(url).toContain('assets=cog_default');
    expect(url).toContain('colormap_name=rdbu_r');
    // URLSearchParams serializes 1.5e15 as the integer 1500000000000000
    expect(url).toContain('rescale=0%2C1500000000000000');
  });

  it('URL-encodes the collection ID', () => {
    const url = buildTilejsonUrl({ ...BASE_PARAMS, collectionId: 'my collection/v2' });
    expect(url).toContain('/collections/my%20collection%2Fv2/');
  });

  it('URL-encodes the item ID', () => {
    const url = buildTilejsonUrl({ ...BASE_PARAMS, itemId: 'item with spaces & chars' });
    expect(url).toContain('/items/item%20with%20spaces%20%26%20chars/');
  });

  it('strips a trailing slash from rasterApiUrl', () => {
    const url = buildTilejsonUrl({ ...BASE_PARAMS, rasterApiUrl: 'https://openveda.cloud/api/raster/' });
    // Should not produce double slash before /collections
    expect(url).not.toContain('raster//collections');
    expect(url).toContain('/api/raster/collections/');
  });

  it('serialises rescale as "min,max"', () => {
    const url = buildTilejsonUrl({ ...BASE_PARAMS, rescale: [100, 2000] as const });
    // URLSearchParams encodes the comma
    expect(url).toContain('rescale=100%2C2000');
  });
});

describe('extractTileUrl', () => {
  const makeTileJSON = (tiles: string[]): TileJSON => ({
    tilejson: '3.0.0',
    tiles,
    minzoom: 0,
    maxzoom: 12,
  });

  it('returns the first tile URL', () => {
    const tj = makeTileJSON(['https://example.com/tiles/{z}/{x}/{y}.png', 'https://example2.com/tiles/{z}/{x}/{y}.png']);
    expect(extractTileUrl(tj)).toBe('https://example.com/tiles/{z}/{x}/{y}.png');
  });

  it('throws when the tiles array is empty', () => {
    const tj = makeTileJSON([]);
    expect(() => extractTileUrl(tj)).toThrow('empty tiles array');
  });
});
