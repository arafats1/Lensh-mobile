const PRODUCTION_API = "https://api.lenshh.com";

/** Override with EXPO_PUBLIC_API_URL in eas.json or .env (local dev: http://127.0.0.1:1337). */
export const API_URL = (
  process.env.EXPO_PUBLIC_API_URL || (__DEV__ ? "http://127.0.0.1:1337" : PRODUCTION_API)
).replace(/\/$/, "");
