// ============================================================
// SafeHer — Supabase Edge Function: calculate-safety-score
// Endpoint: POST /functions/v1/calculate-safety-score
// ============================================================

// @ts-nocheck
// @ts-ignore
/// <reference lib="deno.ns" />

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// ---- CORS Headers ----
const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// ---- Helper: JSON response ----
function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// ---- Helper: Error response ----
function errorResponse(message: string, status = 400): Response {
  return jsonResponse({ error: message }, status);
}

// ---- Types ----
interface RouteGeometry {
  type: string;
  coordinates: number[][];
}

interface RiskZoneRow {
  name: string;
  risk_score: number;
  geojson: string;
}

interface RiskZoneResult {
  name: string;
  risk_score: number;
  geojson: Record<string, unknown>;
}

Deno.serve(async (req: Request): Promise<Response> => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  // Only accept POST
  if (req.method !== "POST") {
    return errorResponse("Method not allowed. Use POST.", 405);
  }

  try {
    // ---- Parse request body ----
    const body = await req.json();
    const routeGeometry: RouteGeometry | undefined = body?.route_geometry;

    if (!routeGeometry) {
      return errorResponse("Missing 'route_geometry' in request body.");
    }

    if (routeGeometry.type !== "LineString") {
      return errorResponse("route_geometry.type must be 'LineString'.");
    }

    if (
      !Array.isArray(routeGeometry.coordinates) ||
      routeGeometry.coordinates.length < 2
    ) {
      return errorResponse(
        "route_geometry.coordinates must be an array with at least 2 [lng, lat] points."
      );
    }

    // ---- Initialize Supabase client (service role for DB access) ----
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !serviceRoleKey) {
      return errorResponse(
        "Server misconfiguration: missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.",
        500
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Serialise the GeoJSON for use in SQL parameters
    const routeGeoJSON = JSON.stringify(routeGeometry);

    // ---- 1. Calculate safety score via PostGIS function ----
    const { data: scoreData, error: scoreError } = await supabase.rpc(
      "calculate_route_safety",
      { route_geojson: routeGeoJSON }
    );

    if (scoreError) {
      console.error("[calculate-safety-score] RPC score error:", scoreError);
      return errorResponse(
        `Failed to calculate safety score: ${scoreError.message}`,
        500
      );
    }

    const safetyScore: number =
      typeof scoreData === "number" ? scoreData : 100;

    // ---- 2. Find risk zones crossed by the route ----
    const { data: crossedZones, error: zonesError } = await supabase.rpc(
      "get_intersecting_risk_zones",
      { route_geojson: routeGeoJSON }
    );

    if (zonesError) {
      console.error("[calculate-safety-score] RPC zones error:", zonesError);
      return errorResponse(
        `Failed to query intersecting risk zones: ${zonesError.message}`,
        500
      );
    }

    const riskZonesCrossed: RiskZoneResult[] = [];

    if (Array.isArray(crossedZones)) {
      for (const z of crossedZones as RiskZoneRow[]) {
        let parsedGeoJson: Record<string, unknown> = {};
        try {
          parsedGeoJson = JSON.parse(z.geojson);
        } catch {
          console.warn(
            `[calculate-safety-score] Malformed GeoJSON for zone "${z.name}", skipping geometry.`
          );
        }
        riskZonesCrossed.push({
          name: z.name,
          risk_score: z.risk_score,
          geojson: parsedGeoJson,
        });
      }
    }

    // ---- 3. Return result ----
    return jsonResponse({
      score: safetyScore,
      risk_zones_crossed: riskZonesCrossed,
    });
  } catch (err: unknown) {
    console.error("[calculate-safety-score] Unhandled error:", err);

    if (err instanceof SyntaxError) {
      return errorResponse("Invalid JSON in request body.", 400);
    }

    const message =
      err instanceof Error ? err.message : "Unknown error occurred";
    return errorResponse(`Internal server error: ${message}`, 500);
  }
});
