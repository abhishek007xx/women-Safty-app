import { NextRequest, NextResponse } from "next/server";

// Geocode an address string to coordinates using Nominatim (OpenStreetMap free geocoding)
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get("q");

  if (!query) {
    return NextResponse.json({ error: "Query parameter 'q' is required" }, { status: 400 });
  }

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
      query
    )}&limit=5&countrycodes=in&addressdetails=1`;

    const resp = await fetch(url, {
      headers: {
        "User-Agent": "WayGuard-App/1.0 (women safety app)",
      },
    });

    if (!resp.ok) {
      return NextResponse.json({ error: "Geocoding failed", results: [] }, { status: resp.status });
    }

    const data = await resp.json();
    const results = (data || []).map((f: {
      place_id: number;
      display_name: string;
      name?: string;
      lat: string;
      lon: string;
      type?: string;
      class?: string;
    }) => ({
      id: f.place_id.toString(),
      name: f.name || f.display_name.split(",")[0],
      fullName: f.display_name,
      lat: parseFloat(f.lat),
      lng: parseFloat(f.lon),
      type: f.type || f.class || "place",
    }));

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Geocode API error:", error);
    return NextResponse.json({ error: "Failed to geocode address", results: [] }, { status: 500 });
  }
}
