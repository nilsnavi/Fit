const runtimeApiUrl =
  typeof window !== 'undefined' ? window.__APP_CONFIG__?.API_URL : undefined;

export const ENV = {
  API_URL: runtimeApiUrl || import.meta.env.VITE_API_URL || '/api',
} as const;
