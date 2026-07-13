import { NextRequest, NextResponse } from "next/server";

// Fetch nearby safe places from Overpass API (OpenStreetMap)
// Tries multiple Overpass servers with retry logic for reliability
// Categories: police, hospital, metro, pharmacy, fire_station, bus_stop
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");
  const radius = searchParams.get("radius") || "3000";
  const type = searchParams.get("type");

  if (!lat || !lng) {
    return NextResponse.json({ error: "lat and lng are required" }, { status: 400 });
  }

  const latNum = parseFloat(lat);
  const lngNum = parseFloat(lng);

  // Delhi bounding box check
  const DELHI_BOUNDS = { north: 28.88, south: 28.40, east: 77.35, west: 76.83 };
  const isInDelhi =
    latNum <= DELHI_BOUNDS.north &&
    latNum >= DELHI_BOUNDS.south &&
    lngNum <= DELHI_BOUNDS.east &&
    lngNum >= DELHI_BOUNDS.west;

  const queryLat = isInDelhi ? latNum : 28.6139;
  const queryLng = isInDelhi ? lngNum : 77.2090;

  // Build Overpass query based on requested type
  const buildQuery = (t: string | null) => {
    if (t === "police") {
      return `node["amenity"="police"](around:${radius},${queryLat},${queryLng});`;
    }
    if (t === "hospital") {
      return `node["amenity"="hospital"](around:${radius},${queryLat},${queryLng});node["amenity"="clinic"](around:${radius},${queryLat},${queryLng});`;
    }
    if (t === "metro") {
      return `node["railway"="station"](around:${radius},${queryLat},${queryLng});`;
    }
    if (t === "pharmacy") {
      return `node["amenity"="pharmacy"](around:${radius},${queryLat},${queryLng});`;
    }
    if (t === "fire_station") {
      return `node["amenity"="fire_station"](around:${radius},${queryLat},${queryLng});`;
    }
    return `
      node["amenity"="police"](around:${radius},${queryLat},${queryLng});
      node["amenity"="hospital"](around:${radius},${queryLat},${queryLng});
      node["railway"="station"](around:${radius},${queryLat},${queryLng});
    `;
  };

  const query = `[out:json][timeout:15];
(
  ${buildQuery(type)}
);
out body;`;

  // Multiple Overpass servers to try (in order of reliability)
  const overpassServers = [
    "https://overpass.openstreetmap.fr/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass-api.de/api/interpreter",
  ];

  for (const serverUrl of overpassServers) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      const resp = await fetch(serverUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "WayGuard-App/1.0",
        },
        body: "data=" + encodeURIComponent(query),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!resp.ok) continue; // try next server

      const data = await resp.json();

      const icons: Record<string, string> = {
        police: "🚔",
        hospital: "🏥",
        clinic: "🏥",
        metro: "🚇",
        pharmacy: "💊",
        fire_station: "🚒",
        bus_stop: "🚌",
      };

      const colors: Record<string, string> = {
        police: "#5E5CE6",
        hospital: "#FF3B30",
        clinic: "#FF3B30",
        metro: "#FF9500",
        pharmacy: "#34C759",
        fire_station: "#FF6B35",
        bus_stop: "#5856D6",
      };

      const places = (data.elements || [])
        .map((el: {
          id: number;
          lat?: number;
          lon?: number;
          tags?: Record<string, string>;
        }) => {
          let placeType: string = "metro";
          if (el.tags?.amenity === "police") placeType = "police";
          else if (el.tags?.amenity === "hospital" || el.tags?.amenity === "clinic") placeType = "hospital";
          else if (el.tags?.amenity === "pharmacy") placeType = "pharmacy";
          else if (el.tags?.amenity === "fire_station") placeType = "fire_station";
          else if (el.tags?.railway === "station") placeType = "metro";
          else if (el.tags?.highway === "bus_stop") placeType = "bus_stop";

          const pLat = el.lat;
          const pLng = el.lon;
          if (!pLat || !pLng) return null;

          const R = 6371000;
          const dLat = ((pLat - latNum) * Math.PI) / 180;
          const dLng = ((pLng - lngNum) * Math.PI) / 180;
          const a =
            Math.sin(dLat / 2) ** 2 +
            Math.cos((latNum * Math.PI) / 180) *
              Math.cos((pLat * Math.PI) / 180) *
              Math.sin(dLng / 2) ** 2;
          const distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

          return {
            id: el.id,
            name: el.tags?.name || `${placeType.charAt(0).toUpperCase() + placeType.slice(1)} Station`,
            type: placeType,
            lat: pLat,
            lng: pLng,
            icon: icons[placeType] || "📍",
            color: colors[placeType] || "#5E5CE6",
            distance: Math.round(distance),
          };
        })
        .filter(Boolean)
        .sort((a: { distance: number }, b: { distance: number }) => a.distance - b.distance);

      if (places.length > 0) {
        return NextResponse.json({ places, inDelhi: isInDelhi });
      }
      // If no places found, try next server
    } catch {
      // Network error or timeout — try next server
      continue;
    }
  }

  // All servers failed — return empty (frontend will use fallback data)
  return NextResponse.json({ places: [], inDelhi: isInDelhi, fallback: true });
}
