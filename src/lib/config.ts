// SafeHer Configuration — Mapbox & Supabase
export const CONFIG = {
  // Mapbox (used for map rendering + geocoding + directions)
  MAPBOX_TOKEN: "process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "YOUR_MAPBOX_PUBLIC_TOKEN"",

  // Supabase
  SUPABASE_URL: "https://kpxnnqiimbdgonlretgy.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_jdJ_hfZnhyQtKxZ2_2R1Aw_Utdfsc_Y",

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

// Helper to get user's current position as a Promise
export function getCurrentPosition(): Promise<GeolocationPosition | null> {
  return new Promise((resolve) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(pos),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  });
}
