// All external API roots live here. Components and hooks import from this
// module; no URL string ever appears as a literal outside this file.

export const STAC_API_URL =
  import.meta.env.VITE_STAC_API_URL ?? 'https://openveda.cloud/api/stac';

export const RASTER_API_URL =
  import.meta.env.VITE_RASTER_API_URL ?? 'https://openveda.cloud/api/raster';
