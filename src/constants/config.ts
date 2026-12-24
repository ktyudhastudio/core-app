const appEnv = import.meta.env;

/** APP */
export const APP_ENV = appEnv.VITE_APP_ENV ?? "local";
export const APP_URL = appEnv.VITE_APP_URL ?? "http://localhost:5173";
export const APP_NAME = appEnv.VITE_APP_NAME ?? "CORE";

/** BACKEND */
export const BASE_API_URL = appEnv.VITE_BASE_API_URL ?? "http://127.0.0.1:8000/api";
export const BASE_API_VERSION = appEnv.VITE_BASE_API_VERSION ?? "v1";

/** LOGGING */
export const SENTRY_DSN = appEnv.VITE_SENTRY_DSN;
export const GA_ID = appEnv.VITE_GA_ID;

const config = {
  APP_ENV,
  APP_NAME,
  APP_URL,
  BASE_API_URL,
  BASE_API_VERSION,
  SENTRY_DSN,
  GA_ID,
};

export default config;
