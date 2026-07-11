import { NextRequest, NextResponse } from "next/server";

// Fetch nearby safe places from Overpass API (OpenStreetMap)
// Categories: police, hospital, metro, pharmacy, fire_station, bus_stop
// Restricted to Delhi NCR area via bounding box
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");
  const radius = searchParams.get("radius") || "3000"; // 3km default
  const type = searchParams.get("type"); // optional: single type filter

  if (!lat || !lng) {
    return NextResponse.json({ error: "lat and lng are required" }, { status: 400 });
  }

  const latNum = parseFloat(lat);
  const lngNum = parseFloat(lng);

  // Delhi bounding box check — reject if outside Delhi
  const DELHI_BOUNDS = { north: 28.88, south: 28.40, east: 77.35, west: 76.83 };
  const isInDelhi =
    latNum <= DELHI_BOUNDS.north &&
    latNum >= DELHI_BOUNDS.south &&
    lngNum <= DELHI_BOUNDS.east &&
    lngNum >= DELHI_BOUNDS.west;

  // If outside Delhi, clamp to Delhi center
  const queryLat = isInDelhi ? latNum : 28.6139;
  const queryLng = isInDelhi ? lngNum : 77.2090;

  // Build Overpass query based on requested type or all types
  const buildQuery = (t: string | null) => {
    if (t === "police") {
      return `node["amenity"="police"](around:${radius},${queryLat},${queryLng});`;
    }
    if (t === "hospital") {
      return `node["amenity"="hospital"](around:${radius},${queryLat},${queryLng});node["amenity"="clinic"](around:${radius},${queryLat},${queryLng});`;
    }
    if (t === "metro") {
      return `node["railway"="station"]["station"="subway"](around:${radius},${queryLat},${queryLng});node["railway"="station"](around:${radius},${queryLat},${queryLng});`;
    }
    if (t === "pharmacy") {
      return `node["amenity"="pharmacy"](around:${radius},${queryLat},${queryLng});`;
    }
    if (t === "fire_station") {
      return `node["amenity"="fire_station"](around:${radius},${queryLat},${queryLng});`;
    }
    if (t === "bus_stop") {
      return `node["highway"="bus_stop"](around:${radius},${queryLat},${queryLng});`;
    }
    // All types
    return `
      node["amenity"="police"](around:${radius},${queryLat},${queryLng});
      node["amenity"="hospital"](around:${radius},${queryLat},${queryLng});
      node["amenity"="clinic"](around:${radius},${queryLat},${queryLng});
      node["railway"="station"](around:${radius},${queryLat},${queryLng});
      node["amenity"="pharmacy"](around:${radius},${queryLat},${queryLng});
      node["amenity"="fire_station"](around:${radius},${queryLat},${queryLng});
    `;
  };

  const query = `[out:json][timeout:25];
(
  ${buildQuery(type)}
);
out body;`;

  try {
    const resp = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "data=" + encodeURIComponent(query),
    });

    if (!resp.ok) {
      return NextResponse.json({ places: [], error: "Overpass API unavailable" });
    }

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

        // Calculate distance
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

    return NextResponse.json({ places, inDelhi: isInDelhi });
  } catch (error) {
    console.error("Places API error:", error);
    return NextResponse.json({ places: [], error: "Failed to fetch places" });
  }
}
