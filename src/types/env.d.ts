/// <reference types="vite/client" />

// Extend Vite's ImportMetaEnv with project-specific VITE_ variables.
// Declaring them optional (?) keeps the type honest: at runtime the variable
// is undefined when .env is absent, which forces the fallback in endpoints.ts.
interface ImportMetaEnv {
  readonly VITE_STAC_API_URL?: string;
  readonly VITE_RASTER_API_URL?: string;
}
