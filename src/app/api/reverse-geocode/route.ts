import { NextRequest, NextResponse } from "next/server";

// Reverse geocode coordinates to a place name using Nominatim (OpenStreetMap)
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const lng = searchParams.get("lng");
  const lat = searchParams.get("lat");

  if (!lng || !lat) {
    return NextResponse.json({ error: "lng and lat are required" }, { status: 400 });
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`;

    const resp = await fetch(url, {
      headers: {
        "User-Agent": "WayGuard-App/1.0 (women safety app)",
      },
    });

    if (!resp.ok) {
      return NextResponse.json({ error: "Reverse geocoding failed" }, { status: resp.status });
    }

    const data = await resp.json();
    const address = data.address || {};

    const name =
      address.amenity ||
      address.shop ||
      address.building ||
      address.road ||
      address.neighbourhood ||
      address.suburb ||
      data.name ||
      "Current Location";

    const fullName = data.display_name || name;

    return NextResponse.json({
      name,
      fullName,
      address: fullName,
    });
  } catch (error) {
    console.error("Reverse geocode API error:", error);
    return NextResponse.json({ error: "Failed to reverse geocode" }, { status: 500 });
  }
}
