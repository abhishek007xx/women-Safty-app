import { NextRequest, NextResponse } from "next/server";

// Get directions between two points using OSRM (Open Source Routing Machine)
// Tries multiple OSRM servers with retry logic for reliability
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const startLng = searchParams.get("startLng");
  const startLat = searchParams.get("startLat");
  const endLng = searchParams.get("endLng");
  const endLat = searchParams.get("endLat");
  const mode = searchParams.get("mode") || "walking";

  if (!startLng || !startLat || !endLng || !endLat) {
    return NextResponse.json(
      { error: "startLng, startLat, endLng, endLat are required" },
      { status: 400 }
    );
  }

  // OSRM profile mapping
  const profileMap: Record<string, string> = {
    walking: "foot",
    driving: "car",
    cycling: "bike",
    transit: "driving",
  };
  const profile = profileMap[mode] || "foot";

  const startLngNum = parseFloat(startLng);
  const startLatNum = parseFloat(startLat);
  const endLngNum = parseFloat(endLng);
  const endLatNum = parseFloat(endLat);

  // Try multiple OSRM servers with retry logic
  const osrmServers = [
    `https://router.project-osrm.org/route/v1/${profile}/${startLngNum},${startLatNum};${endLngNum},${endLatNum}?alternatives=true&geometries=geojson&overview=full`,
  ];

  for (const url of osrmServers) {
    // Try up to 3 times per server
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 12000);

        const resp = await fetch(url, {
          signal: controller.signal,
          headers: { "User-Agent": "WayGuard-App/1.0" },
        });
        clearTimeout(timeout);

        if (!resp.ok) {
          if (attempt < 3) continue;
          break; // try next server
        }

        const data = await resp.json();

        if (data.routes && data.routes.length > 0) {
          const routes = data.routes.slice(0, 3).map((r: {
            geometry: { coordinates: [number, number][] };
            distance: number;
            duration: number;
          }, i: number) => ({
            id: `route-${i}`,
            geometry: r.geometry,
            coordinates: r.geometry.coordinates,
            distance: r.distance,
            duration: r.duration,
          }));
          return NextResponse.json({ routes });
        }
      } catch {
        // Timeout or network error — retry
        if (attempt < 3) {
          await new Promise((r) => setTimeout(r, 1000 * attempt));
          continue;
        }
      }
    }
  }

  // If all OSRM attempts fail, use direct route fallback
  const directRoute = generateDirectRoute(startLngNum, startLatNum, endLngNum, endLatNum, mode);
  return NextResponse.json({ routes: [directRoute], fallback: true });
}

// Generate a direct route with intermediate points (fallback when routing API fails)
function generateDirectRoute(
  startLng: number,
  startLat: number,
  endLng: number,
  endLat: number,
  mode: string
) {
  const coordinates: [number, number][] = [];
  const steps = 30;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // Add slight curve to approximate a road
    const midLng = (startLng + endLng) / 2 + (endLat - startLat) * 0.03;
    const midLat = (startLat + endLat) / 2 - (endLng - startLng) * 0.03;
    const lng = (1 - t) ** 2 * startLng + 2 * (1 - t) * t * midLng + t ** 2 * endLng;
    const lat = (1 - t) ** 2 * startLat + 2 * (1 - t) * t * midLat + t ** 2 * endLat;
    coordinates.push([lng, lat]);
  }

  // Calculate approximate distance (haversine)
  const R = 6371000;
  const dLat = ((endLat - startLat) * Math.PI) / 180;
  const dLng = ((endLng - startLng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((startLat * Math.PI) / 180) *
      Math.cos((endLat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  const distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  // Estimate duration based on mode
  const speeds: Record<string, number> = { walking: 1.4, driving: 8.3, cycling: 4.2, transit: 8.3 };
  const duration = distance / (speeds[mode] || 1.4);

  return {
    id: "route-0",
    geometry: { type: "LineString" as const, coordinates },
    coordinates,
    distance,
    duration,
  };
}
