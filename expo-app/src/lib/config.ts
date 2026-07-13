// SafeHer Configuration — Mapbox & Supabase
export const CONFIG = {
  // Mapbox (used for map rendering + geocoding + directions)
  MAPBOX_TOKEN: "",

  // Supabase
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",

  // App defaults — New Delhi
  DEFAULT_CENTER: { lng: 77.209, lat: 28.6139 },
  DEFAULT_ZOOM: 12,

  // Safety check
  SAFETY_CHECK_INTERVAL: 300, // seconds
  SOS_COUNTDOWN: 5,
  ANOMALY_SPEED_THRESHOLD: 120, // km/h
  ANOMALY_DEVIATION_METERS: 500,
  TRACKING_INTERVAL: 5000, // ms
} as const;

// NOTE: In the Expo app, getCurrentPosition is provided by `src/lib/location.ts`
// using expo-location instead of the browser's navigator.geolocation API.
