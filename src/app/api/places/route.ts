import { NextRequest, NextResponse } from "next/server";

// Fetch nearby safe places from Overpass API (OpenStreetMap)
// Types: police, hospital, metro (railway station)
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");
  const radius = searchParams.get("radius") || "2000"; // 2km default

  if (!lat || !lng) {
    return NextResponse.json({ error: "lat and lng are required" }, { status: 400 });
  }

  const latNum = parseFloat(lat);
  const lngNum = parseFloat(lng);

  const query = `[out:json][timeout:25];
(
  node["amenity"="police"](around:${radius},${latNum},${lngNum});
  node["amenity"="hospital"](around:${radius},${latNum},${lngNum});
  node["railway"="station"](around:${radius},${latNum},${lngNum});
);
out body;`;

  try {
    const resp = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "data=" + encodeURIComponent(query),
    });

    if (!resp.ok) {
      // Fallback: return empty instead of error so UI can handle gracefully
      return NextResponse.json({ places: [], error: "Overpass API unavailable" });
    }

    const data = await resp.json();

    const places = (data.elements || [])
      .map((el: {
        id: number;
        lat?: number;
        lon?: number;
        tags?: Record<string, string>;
      }) => {
        let type: "police" | "hospital" | "metro" = "metro";
        if (el.tags?.amenity === "police") type = "police";
        else if (el.tags?.amenity === "hospital") type = "hospital";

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

        const icons: Record<string, string> = {
          police: "🚔",
          hospital: "🏥",
          metro: "🚇",
        };

        return {
          id: el.id,
          name: el.tags?.name || `${type.charAt(0).toUpperCase() + type.slice(1)} Station`,
          type,
          lat: pLat,
          lng: pLng,
          icon: icons[type],
          distance: Math.round(distance),
        };
      })
      .filter(Boolean)
      .sort((a: { distance: number }, b: { distance: number }) => a.distance - b.distance);

    return NextResponse.json({ places });
  } catch (error) {
    console.error("Places API error:", error);
    return NextResponse.json({ places: [], error: "Failed to fetch places" });
  }
}
