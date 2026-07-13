/**
 * Neo4j Service — Data access layer for WayGuard
 *
 * Graph Data Model:
 *
 * Nodes:
 *   (:RiskZone {id, name, riskScore, type, lat, lng})
 *   (:SafePlace {id, name, type, lat, lng})
 *   (:CctvCamera {id, name, lat, lng, area, cameraType})
 *   (:User {id, email, name, phone})
 *   (:EmergencyContact {id, name, phone, relation})
 *   (:Trip {id, destination, startTime, status})
 *
 * Relationships:
 *   (User)-[:HAS_CONTACT]->(EmergencyContact)
 *   (User)-[:STARTED_TRIP]->(Trip)
 *   (RiskZone)-[:NEAR]->(SafePlace)  — within 1km
 *   (CctvCamera)-[:COVERS]->(RiskZone) — camera near risk zone
 *   (SafePlace)-[:SERVES_AREA]->(RiskZone)
 */

import { runQuery, isNeo4jConfigured } from "./neo4j";
import { RISK_ZONES, SAFE_PLACES } from "./safety-data";
import { CCTV_CAMERAS } from "./cctv-data";
import { haversineDistance } from "./geo";

// ===== Types =====
export interface Neo4jRiskZone {
  id: string;
  name: string;
  riskScore: number;
  type: string;
  lat: number;
  lng: number;
}

export interface Neo4jSafePlace {
  id: string;
  name: string;
  type: string;
  lat: number;
  lng: number;
}

export interface Neo4jCctvCamera {
  id: string;
  name: string;
  lat: number;
  lng: number;
  area: string;
  cameraType: string;
}

// ===== Seed Function =====
export async function seedNeo4jDatabase(): Promise<{ success: boolean; message: string }> {
  if (!isNeo4jConfigured()) {
    return { success: false, message: "Neo4j not configured. Set NEO4J_URI, NEO4J_USERNAME, NEO4J_PASSWORD env vars." };
  }

  try {
    // Create constraints
    await runQuery("CREATE CONSTRAINT IF NOT EXISTS FOR (r:RiskZone) REQUIRE r.id IS UNIQUE");
    await runQuery("CREATE CONSTRAINT IF NOT EXISTS FOR (s:SafePlace) REQUIRE s.id IS UNIQUE");
    await runQuery("CREATE CONSTRAINT IF NOT EXISTS FOR (c:CctvCamera) REQUIRE c.id IS UNIQUE");

    // Seed Risk Zones
    for (const zone of RISK_ZONES) {
      await runQuery(
        `MERGE (r:RiskZone {id: $id})
         SET r.name = $name, r.riskScore = $riskScore, r.type = $type,
             r.lat = $lat, r.lng = $lng`,
        {
          id: zone.name.replace(/\s+/g, "-").toLowerCase(),
          name: zone.name,
          riskScore: zone.riskScore,
          type: zone.type,
          lat: zone.lat,
          lng: zone.lng,
        }
      );
    }

    // Seed Safe Places
    for (const place of SAFE_PLACES) {
      await runQuery(
        `MERGE (s:SafePlace {id: $id})
         SET s.name = $name, s.type = $type, s.lat = $lat, s.lng = $lng`,
        {
          id: `${place.type}-${place.name.replace(/\s+/g, "-").toLowerCase()}`,
          name: place.name,
          type: place.type,
          lat: place.lat,
          lng: place.lng,
        }
      );
    }

    // Seed CCTV Cameras
    for (const cam of CCTV_CAMERAS) {
      await runQuery(
        `MERGE (c:CctvCamera {id: $id})
         SET c.name = $name, c.lat = $lat, c.lng = $lng,
             c.area = $area, c.cameraType = $cameraType`,
        {
          id: cam.id,
          name: cam.name,
          lat: cam.lat,
          lng: cam.lng,
          area: cam.area,
          cameraType: cam.type,
        }
      );
    }

    // Create NEAR relationships (RiskZone -> SafePlace within 1km)
    for (const zone of RISK_ZONES) {
      for (const place of SAFE_PLACES) {
        const dist = haversineDistance(zone.lat, zone.lng, place.lat, place.lng);
        if (dist < 1000) {
          const zoneId = zone.name.replace(/\s+/g, "-").toLowerCase();
          const placeId = `${place.type}-${place.name.replace(/\s+/g, "-").toLowerCase()}`;
          await runQuery(
            `MATCH (r:RiskZone {id: $zoneId}), (s:SafePlace {id: $placeId})
             MERGE (r)-[:NEAR {distance: $dist}]->(s)`,
            { zoneId, placeId, dist: Math.round(dist) }
          );
        }
      }
    }

    return { success: true, message: `Seeded ${RISK_ZONES.length} risk zones, ${SAFE_PLACES.length} safe places, ${CCTV_CAMERAS.length} CCTV cameras` };
  } catch (error) {
    console.error("[Neo4j] Seed error:", error);
    return { success: false, message: `Seed failed: ${error instanceof Error ? error.message : "Unknown error"}` };
  }
}

// ===== Query Functions =====

export async function getRiskZonesFromNeo4j(): Promise<Neo4jRiskZone[]> {
  if (!isNeo4jConfigured()) return [];
  const results = await runQuery<Neo4jRiskZone>(
    "MATCH (r:RiskZone) RETURN r.id as id, r.name as name, r.riskScore as riskScore, r.type as type, r.lat as lat, r.lng as lng"
  );
  return results;
}

export async function getSafePlacesFromNeo4j(type?: string): Promise<Neo4jSafePlace[]> {
  if (!isNeo4jConfigured()) return [];
  const query = type
    ? "MATCH (s:SafePlace {type: $type}) RETURN s.id as id, s.name as name, s.type as type, s.lat as lat, s.lng as lng"
    : "MATCH (s:SafePlace) RETURN s.id as id, s.name as name, s.type as type, s.lat as lat, s.lng as lng";
  const results = await runQuery<Neo4jSafePlace>(query, type ? { type } : {});
  return results;
}

export async function getCctvCamerasFromNeo4j(): Promise<Neo4jCctvCamera[]> {
  if (!isNeo4jConfigured()) return [];
  const results = await runQuery<Neo4jCctvCamera>(
    "MATCH (c:CctvCamera) RETURN c.id as id, c.name as name, c.lat as lat, c.lng as lng, c.area as area, c.cameraType as cameraType"
  );
  return results;
}

export async function getNearbySafePlacesFromNeo4j(
  lat: number,
  lng: number,
  filterType?: string
): Promise<Neo4jSafePlace[]> {
  if (!isNeo4jConfigured()) return [];

  // Neo4j doesn't have native haversine, so we fetch all and filter in app
  const allPlaces = await getSafePlacesFromNeo4j(filterType);
  return allPlaces
    .map((p) => ({
      ...p,
      distance: haversineDistance(lat, lng, p.lat, p.lng),
    }))
    .sort((a, b) => a.distance - b.distance);
}

export async function getRiskZonesNearPointFromNeo4j(
  lat: number,
  lng: number,
  radiusMeters: number
): Promise<(Neo4jRiskZone & { distance: number })[]> {
  if (!isNeo4jConfigured()) return [];
  const allZones = await getRiskZonesFromNeo4j();
  return allZones
    .map((z) => ({
      ...z,
      distance: haversineDistance(lat, lng, z.lat, z.lng),
    }))
    .filter((z) => z.distance < radiusMeters)
    .sort((a, b) => a.distance - b.distance);
}

// Check Neo4j status for health check
export async function getNeo4jStatus(): Promise<{
  configured: boolean;
  connected: boolean;
  counts: { riskZones: number; safePlaces: number; cctvCameras: number };
}> {
  const configured = isNeo4jConfigured();
  if (!configured) {
    return { configured: false, connected: false, counts: { riskZones: 0, safePlaces: 0, cctvCameras: 0 } };
  }

  try {
    const [riskZones, safePlaces, cctvCameras] = await Promise.all([
      runQuery<{ count: number }>("MATCH (r:RiskZone) RETURN count(r) as count"),
      runQuery<{ count: number }>("MATCH (s:SafePlace) RETURN count(s) as count"),
      runQuery<{ count: number }>("MATCH (c:CctvCamera) RETURN count(c) as count"),
    ]);

    return {
      configured: true,
      connected: true,
      counts: {
        riskZones: riskZones[0]?.count || 0,
        safePlaces: safePlaces[0]?.count || 0,
        cctvCameras: cctvCameras[0]?.count || 0,
      },
    };
  } catch {
    return { configured: true, connected: false, counts: { riskZones: 0, safePlaces: 0, cctvCameras: 0 } };
  }
}
