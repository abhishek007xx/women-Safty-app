// ============================================
// CONFIG — API Keys & Constants
// Replace these placeholders with your real keys
// ============================================

const CONFIG = Object.freeze({
  // Mapbox
  MAPBOX_TOKEN: '"YOUR_MAPBOX_PUBLIC_TOKEN"',

  // Supabase
  SUPABASE_URL: 'https://kpxnnqiimbdgonlretgy.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_jdJ_hfZnhyQtKxZ2_2R1Aw_Utdfsc_Y',

  // App defaults
  DEFAULT_CENTER: [77.2090, 28.6139], // [lng, lat] — New Delhi
  DEFAULT_ZOOM: 13,
  SAFETY_CHECK_INTERVAL: 300, // seconds (5 min)
  SOS_COUNTDOWN: 10,          // seconds before auto-SOS
  ANOMALY_SPEED_THRESHOLD: 120, // km/h — flag if exceeded
  ANOMALY_DEVIATION_METERS: 500, // meters off-route to flag
  TRACKING_INTERVAL: 5000,    // ms between GPS pings
});
