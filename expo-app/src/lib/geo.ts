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

// Format duration for display
export function formatDuration(seconds: number): string {
  const mins = Math.round(seconds / 60);
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hrs}h ${remMins}m`;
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

// Calculate a safety score for a route based on risk zones
// Uses the seeded Delhi risk zones data
export function calculateRouteSafety(
  routeCoords: [number, number][],
  riskZones: { lat: number; lng: number; riskScore: number; radius?: number }[]
): number {
  if (!routeCoords.length || !riskZones.length) return 85;

  let totalRisk = 0;
  let pointsNearRisk = 0;

  for (const coord of routeCoords) {
    for (const zone of riskZones) {
      const dist = haversineDistance(coord[1], coord[0], zone.lat, zone.lng);
      const radius = zone.radius || 300; // 300m default zone radius
      if (dist < radius) {
        // Closer = higher risk contribution
        const proximityFactor = 1 - dist / radius;
        totalRisk += zone.riskScore * proximityFactor;
        pointsNearRisk++;
      }
    }
  }

  if (pointsNearRisk === 0) return 92; // Clean route

  // Average risk per point near risk zones
  const avgRisk = totalRisk / Math.max(pointsNearRisk, 1);
  // Score = 100 - weighted risk (scaled)
  const score = Math.round(100 - avgRisk * 0.7);
  return Math.max(10, Math.min(100, score));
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
