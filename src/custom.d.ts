/// <reference types="vite/client" />

declare module '*.svg' {
  const content: string;
  export default content;
}
declare const __APP_VERSION__: string;

declare module '*.png' {
  const value: string;
  export = value;
}
/// <reference types="vite-plugin-svgr/client" />

// Runtime configuration injected by docker-entrypoint.d/40-generate-config.sh (env-config.js).
interface Window {
  _env_?: Record<string, string | undefined>;
}

interface ImportMetaEnv {
  readonly VITE_UCENTRALSEC_URL?: string;
  readonly VITE_OIDC_ENABLED?: string;
  readonly VITE_OIDC_LABEL?: string;
}
