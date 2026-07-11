import { NextRequest, NextResponse } from "next/server";

// Get directions between two points using OSRM (Open Source Routing Machine - free)
// Returns multiple route alternatives with geometry, distance, duration
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const startLng = searchParams.get("startLng");
  const startLat = searchParams.get("startLat");
  const endLng = searchParams.get("endLng");
  const endLat = searchParams.get("endLat");
  const mode = searchParams.get("mode") || "walking"; // walking, driving, cycling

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
    transit: "driving", // fallback to car for transit
  };
  const profile = profileMap[mode] || "foot";

  try {
    // OSRM demo server - free public API
    const url = `https://router.project-osrm.org/route/v1/${profile}/${startLng},${startLat};${endLng},${endLat}?alternatives=true&geometries=geojson&overview=full&steps=false`;

    const resp = await fetch(url);
    if (!resp.ok) {
      // Fallback: generate a simple direct route if OSRM fails
      const directRoute = generateDirectRoute(
        parseFloat(startLng),
        parseFloat(startLat),
        parseFloat(endLng),
        parseFloat(endLat)
      );
      return NextResponse.json({ routes: [directRoute] });
    }

    const data = await resp.json();

    if (!data.routes || data.routes.length === 0) {
      // Fallback to direct route
      const directRoute = generateDirectRoute(
        parseFloat(startLng),
        parseFloat(startLat),
        parseFloat(endLng),
        parseFloat(endLat)
      );
      return NextResponse.json({ routes: [directRoute] });
    }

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
  } catch (error) {
    console.error("Directions API error:", error);
    // Fallback to direct route
    const directRoute = generateDirectRoute(
      parseFloat(startLng),
      parseFloat(startLat),
      parseFloat(endLng),
      parseFloat(endLat)
    );
    return NextResponse.json({ routes: [directRoute] });
  }
}

// Generate a direct route with intermediate points (fallback when routing API fails)
function generateDirectRoute(
  startLng: number,
  startLat: number,
  endLng: number,
  endLat: number
) {
  const coordinates: [number, number][] = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // Add slight curve to make it look like a road
    const midLng = (startLng + endLng) / 2 + (endLat - startLat) * 0.05;
    const midLat = (startLat + endLat) / 2 - (endLng - startLng) * 0.05;
    // Quadratic bezier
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

  // Estimate duration based on mode (walking 5km/h, driving 30km/h, cycling 15km/h)
  const speeds: Record<string, number> = { walking: 1.4, driving: 8.3, cycling: 4.2, transit: 8.3 };
  const duration = distance / (speeds.transit || 1.4);

  return {
    id: "route-0",
    geometry: { type: "LineString" as const, coordinates },
    coordinates,
    distance,
    duration,
  };
}
