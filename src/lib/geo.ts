// Geo helper functions

// Haversine distance between two coordinates (meters)
export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Format distance for display
export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

// Format duration for display (seconds → human readable)
export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)} sec`;
  const mins = Math.round(seconds / 60);
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (remMins === 0) return `${hrs} hr`;
  return `${hrs}h ${remMins}m`;
}

// Format timer for display (seconds → HH:MM:SS)
export function formatTimer(seconds: number): string {
  const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

// Get minimum distance from a point to a route (array of [lng, lat])
export function getMinDistanceToRoute(
  lng: number,
  lat: number,
  coords: [number, number][]
): number {
  let minDist = Infinity;
  for (const c of coords) {
    const d = haversineDistance(lat, lng, c[1], c[0]);
    if (d < minDist) minDist = d;
  }
  return minDist;
}

// Calculate bearing between two points (degrees, 0-360)
// 0 = North, 90 = East, 180 = South, 270 = West
export function calculateBearing(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δλ = ((lng2 - lng1) * Math.PI) / 180;

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) -
    Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);

  const bearing = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  return bearing;
}

// Convert bearing to compass direction
export function bearingToCompass(bearing: number): string {
  const directions = [
    "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
    "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
  ];
  const index = Math.round(bearing / 22.5) % 16;
  return directions[index];
}

// Convert bearing to rotation angle for map marker (degrees, clockwise)
export function bearingToRotation(bearing: number): number {
  return bearing;
}

// Check if it's currently night time (affects safety score)
// Night = 8 PM to 6 AM
export function isNightTime(date: Date = new Date()): boolean {
  const hour = date.getHours();
  return hour >= 20 || hour < 6;
}

// Get time-of-day factor for safety (1.0 = day, higher = more risky at night)
export function getTimeOfDayFactor(date: Date = new Date()): number {
  const hour = date.getHours();
  if (hour >= 22 || hour < 5) return 1.5; // Late night
  if (hour >= 20 || hour < 6) return 1.3; // Night
  if (hour >= 6 && hour < 9) return 0.9; // Early morning
  if (hour >= 9 && hour < 17) return 0.8; // Day
  if (hour >= 17 && hour < 20) return 1.0; // Evening
  return 1.2; // Default
}

// Calculate a safety score for a route based on risk zones
// Now includes time-of-day factor and zone radius
export function calculateRouteSafety(
  routeCoords: [number, number][],
  riskZones: { lat: number; lng: number; riskScore: number; radius?: number; nightRisk?: number }[]
): number {
  if (!routeCoords.length || !riskZones.length) return 92;

  let totalRisk = 0;
  let pointsNearRisk = 0;
  const timeFactor = getTimeOfDayFactor();
  const isNight = isNightTime();

  for (const coord of routeCoords) {
    for (const zone of riskZones) {
      const dist = haversineDistance(coord[1], coord[0], zone.lat, zone.lng);
      const radius = zone.radius || 300; // 300m default zone radius
      if (dist < radius) {
        // Closer = higher risk contribution
        const proximityFactor = 1 - dist / radius;
        // Apply night risk multiplier if it's night
        const nightMultiplier = isNight && zone.nightRisk ? zone.nightRisk : 1.0;
        totalRisk += zone.riskScore * proximityFactor * nightMultiplier;
        pointsNearRisk++;
      }
    }
  }

  if (pointsNearRisk === 0) return 94; // Clean route

  // Average risk per point near risk zones
  const avgRisk = totalRisk / Math.max(pointsNearRisk, 1);
  // Score = 100 - weighted risk (scaled), adjusted by time of day
  const score = Math.round(100 - avgRisk * 0.65 * timeFactor);
  return Math.max(5, Math.min(100, score));
}

// Get color based on safety score
export function getSafetyColor(score: number): string {
  if (score >= 80) return "#34C759"; // Green
  if (score >= 60) return "#FF9500"; // Orange
  if (score >= 40) return "#FFCC00"; // Yellow
  return "#FF3B30"; // Red
}

// Get safety label based on score
export function getSafetyLabel(score: number): string {
  if (score >= 80) return "Very Safe";
  if (score >= 60) return "Moderate";
  if (score >= 40) return "Caution";
  return "High Risk";
}

// Get safety description based on score
export function getSafetyDescription(score: number): string {
  if (score >= 80) return "Well-lit streets with good footfall";
  if (score >= 60) return "Some areas with limited lighting";
  if (score >= 40) return "Passes through caution zones";
  return "High-risk areas on this route";
}

// Calculate ETA based on distance and transport mode
export function calculateETA(distanceMeters: number, mode: string): number {
  // Average speeds (m/s)
  const speeds: Record<string, number> = {
    walking: 1.4, // 5 km/h
    driving: 8.3, // 30 km/h (city traffic)
    cycling: 4.2, // 15 km/h
    transit: 5.6, // 20 km/h (including stops)
  };
  const speed = speeds[mode] || speeds.walking;
  return distanceMeters / speed; // seconds
}

// Create a circle polygon (for map fills) from center + radius
export function createCirclePolygon(
  centerLng: number,
  centerLat: number,
  radiusMeters: number,
  points = 64
): [number, number][] {
  const coords: [number, number][] = [];
  for (let i = 0; i < points; i++) {
    const angle = (i / points) * 2 * Math.PI;
    const dx = radiusMeters * Math.cos(angle);
    const dy = radiusMeters * Math.sin(angle);
    const lat = centerLat + dy / 111320;
    const lng =
      centerLng + dx / (111320 * Math.cos((centerLat * Math.PI) / 180));
    coords.push([lng, lat]);
  }
  coords.push(coords[0]);
  return coords;
}

// Get current time greeting
export function getTimeGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 20) return "Good evening";
  return "Good night";
}

// Format time ago
export function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day ago`;
}
