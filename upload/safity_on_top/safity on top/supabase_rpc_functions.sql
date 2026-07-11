-- ============================================================
-- SafeHer — RPC Wrapper Functions for Edge Function
-- Run this in Supabase SQL Editor AFTER the main migration.
-- ============================================================

-- ============================================================
-- 1. calculate_route_safety_rpc
--    Wraps the existing calculate_route_safety() so it can be
--    called via supabase.rpc() with a GeoJSON text parameter.
-- ============================================================
CREATE OR REPLACE FUNCTION calculate_route_safety_rpc(route_geojson TEXT)
RETURNS INTEGER
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  route_geom GEOMETRY;
  score      INTEGER;
BEGIN
  route_geom := ST_SetSRID(ST_GeomFromGeoJSON(route_geojson), 4326);
  score      := calculate_route_safety(route_geom);
  RETURN score;
END;
$$;

-- ============================================================
-- 2. get_intersecting_risk_zones
--    Returns risk zones that intersect a given route (GeoJSON).
--    Columns: id, name, risk_score, geojson (polygon as GeoJSON text)
-- ============================================================
CREATE OR REPLACE FUNCTION get_intersecting_risk_zones(route_geojson TEXT)
RETURNS TABLE (
  id         INTEGER,
  name       TEXT,
  risk_score INTEGER,
  geojson    TEXT
)
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  route_geom GEOMETRY;
BEGIN
  route_geom := ST_SetSRID(ST_GeomFromGeoJSON(route_geojson), 4326);

  RETURN QUERY
    SELECT
      rz.id,
      rz.name,
      rz.risk_score,
      ST_AsGeoJSON(rz.geom)::TEXT AS geojson
    FROM risk_zones rz
    WHERE ST_Intersects(rz.geom, route_geom)
    ORDER BY rz.risk_score DESC;
END;
$$;
