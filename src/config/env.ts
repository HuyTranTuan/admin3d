import Constants from "expo-constants";

// EXPO_PUBLIC_* vars are inlined at build time by Metro from .env / .env.production.
// We also mirror them into app.config.js `extra` so a broken production build (missing
// env at bundle time) fails loudly instead of silently falling back to localhost.
const extra = (Constants.expoConfig?.extra || {}) as { apiBaseUrl?: string; socketUrl?: string };

const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL || extra.apiBaseUrl;
const socketUrl = process.env.EXPO_PUBLIC_SOCKET_URL || extra.socketUrl;

if (!apiBaseUrl && !__DEV__) {
  // Never silently default to localhost in a production build.
  throw new Error(
    "EXPO_PUBLIC_API_BASE_URL is not set. Production builds must define it (see eas.json / .env.production).",
  );
}

export const ENV = {
  API_BASE_URL: apiBaseUrl || "http://localhost:3600/api/v2",
  SOCKET_URL: socketUrl || "http://localhost:3600",
};
