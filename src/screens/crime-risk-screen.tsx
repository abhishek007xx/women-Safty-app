"use client";

import { AlertTriangle, MapPin, TrendingDown, Shield, Loader2, Video, Moon, Clock } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { ScreenHeader } from "@/components/app/screen-header";
import { MapboxMap, createEmojiMarker } from "@/components/app/mapbox-map";
import { RISK_ZONES } from "@/lib/safety-data";
import { CCTV_CAMERAS } from "@/lib/cctv-data";
import { haversineDistance, formatDistance, isNightTime, getTimeGreeting } from "@/lib/geo";

export function CrimeRiskScreen() {
  const showScreen = useAppStore((s) => s.showScreen);
  const userLocation = useAppStore((s) => s.userLocation);
  const safetyLayers = useAppStore((s) => s.safetyLayers);
  const cctvEnabled = safetyLayers.find((l) => l.id === "cctv-coverage")?.enabled ?? false;

  // Sort risk zones by distance to user
  const riskZonesWithDistance = RISK_ZONES.map((z) => ({
    ...z,
    distance: userLocation ? haversineDistance(userLocation.lat, userLocation.lng, z.lat, z.lng) : 0,
    isNight: isNightTime(),
  })).sort((a, b) => a.distance - b.distance);

  const nearbyRisks = riskZonesWithDistance.filter((z) => z.distance < 5000).slice(0, 5);
  const safeAreas = riskZonesWithDistance
    .filter((z) => z.riskScore < 30 && z.distance < 8000)
    .slice(0, 5);

  // Group risk zones by district for summary
  const districtSummary = riskZonesWithDistance
    .filter((z) => z.distance < 5000)
    .reduce((acc, z) => {
      if (!acc[z.district]) acc[z.district] = { count: 0, avgRisk: 0, zones: [] };
      acc[z.district].count++;
      acc[z.district].zones.push(z);
      return acc;
    }, {} as Record<string, { count: number; avgRisk: number; zones: typeof riskZonesWithDistance }>);

  // Calculate average risk per district
  Object.keys(districtSummary).forEach((d) => {
    const zones = districtSummary[d].zones;
    districtSummary[d].avgRisk = Math.round(zones.reduce((s, z) => s + z.riskScore, 0) / zones.length);
  });

  // Map markers for risk zones
  const riskMarkers = riskZonesWithDistance
    .filter((z) => z.distance < 8000)
    .map((z) => ({
      lng: z.lng,
      lat: z.lat,
      element: createEmojiMarker(z.riskScore > 60 ? "🔴" : z.riskScore > 40 ? "🟠" : "🟡", 20),
      popup: `<div style="padding:4px 8px;text-align:center;min-width:120px;">
        <strong>${z.name}</strong><br>
        <span style="font-size:12px;color:#666;">Risk: ${z.riskScore}/100 · ${z.district}</span><br>
        <span style="font-size:11px;color:#999;">${z.type}</span>
      </div>`,
    }));

  // CCTV markers (if layer enabled and within 5km)
  const cctvMarkers = cctvEnabled && userLocation
    ? CCTV_CAMERAS.filter((cam) => haversineDistance(userLocation.lat, userLocation.lng, cam.lat, cam.lng) < 5000)
        .map((cam) => ({
          lng: cam.lng,
          lat: cam.lat,
          element: createEmojiMarker("📹", 18),
          popup: `<div style="padding:4px 8px;text-align:center;"><strong>📹 ${cam.name}</strong><br><span style="font-size:11px;color:#666;">${cam.area}</span></div>`,
        }))
    : [];

  const mapMarkers = [
    ...(userLocation ? [{ lng: userLocation.lng, lat: userLocation.lat, color: "#5E5CE6" }] : []),
    ...riskMarkers,
    ...cctvMarkers,
  ];

  const nearbyCctvCount = cctvEnabled && userLocation
    ? CCTV_CAMERAS.filter((cam) => haversineDistance(userLocation.lat, userLocation.lng, cam.lat, cam.lng) < 5000).length
    : 0;

  const getColor = (score: number) => (score > 60 ? "#FF3B30" : score > 40 ? "#FF9500" : "#FFCC00");
  const getLevel = (score: number) => (score > 60 ? "High" : score > 40 ? "Medium" : "Low");

  return (
    <div className="flex-1 flex flex-col bg-muted/30 overflow-hidden">
      <ScreenHeader title="Crime Risk Map" />

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {/* Map with risk zones */}
        <div className="px-5 pt-3 pb-4">
          <div className="relative h-60 rounded-3xl overflow-hidden shadow-sm bg-muted">
            {userLocation ? (
              <MapboxMap
                center={userLocation}
                zoom={12}
                markers={mapMarkers}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-[#5E5CE6]" />
              </div>
            )}
            {/* Crime risk badge */}
            <div className="absolute top-3 left-3 px-3 py-1.5 rounded-full bg-red-500 text-white text-xs font-semibold shadow-md flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              Risk Zone Map
            </div>
          </div>
        </div>

        {/* High Risk Warning (if nearby) */}
        {nearbyRisks[0] && nearbyRisks[0].riskScore > 60 && (
          <div className="px-5 pb-4">
            <div className="rounded-3xl bg-gradient-to-br from-[#FF3B30] to-[#FF6B5C] p-4 text-white shadow-lg shadow-red-500/20">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                  <AlertTriangle className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    <h3 className="text-sm font-bold uppercase tracking-wide">High Risk Area</h3>
                  </div>
                  <p className="text-sm font-semibold">{nearbyRisks[0].name} — {formatDistance(nearbyRisks[0].distance)} away</p>
                  <p className="text-xs opacity-90 mt-1">
                    Risk score {nearbyRisks[0].riskScore}/100. Consider taking an alternative route.
                  </p>
                  <button
                    onClick={() => showScreen("route")}
                    className="mt-3 px-4 py-2 rounded-xl bg-white text-red-500 text-xs font-bold hover:bg-white/90 transition"
                  >
                    Find Safer Route
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Night-time warning */}
        {isNightTime() && (
          <div className="px-5 pb-3">
            <div className="rounded-2xl bg-[#1A1A2E] p-3 flex items-center gap-3 border border-[#5E5CE6]/30">
              <Moon className="h-5 w-5 text-[#5E5CE6] shrink-0" />
              <div>
                <p className="text-xs font-bold text-white">Night Time — Higher Risk</p>
                <p className="text-[10px] text-white/70">Risk scores are multiplied at night. Exercise extra caution.</p>
              </div>
            </div>
          </div>
        )}

        {/* Risk Areas List */}
        <div className="px-5 pb-4">
          <h3 className="text-sm font-bold text-foreground mb-2 px-1 flex items-center gap-1.5">
            <TrendingDown className="h-4 w-4 text-red-500" />
            Risk Areas Near You ({nearbyRisks.length})
          </h3>
          <div className="space-y-2">
            {nearbyRisks.map((area, i) => (
              <div key={i} className="bg-white rounded-2xl p-3.5 border border-border/50 flex items-center gap-3">
                <div className="w-1 h-10 rounded-full" style={{ backgroundColor: getColor(area.riskScore) }} />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-sm font-semibold text-foreground">{area.name}</span>
                    {isNightTime() && area.nightRisk && area.nightRisk > 1.4 && (
                      <Moon className="h-3 w-3 text-[#5E5CE6]" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {area.district} · {area.type} · {formatDistance(area.distance)} away
                  </p>
                  <p className="text-[10px] text-muted-foreground/70 mt-0.5">
                    Risk: {area.riskScore}/100
                    {isNightTime() && area.nightRisk ? ` → ${Math.round(area.riskScore * area.nightRisk)} at night` : ""}
                  </p>
                </div>
                <span
                  className="text-[10px] px-2 py-1 rounded-full font-bold text-white"
                  style={{ backgroundColor: getColor(isNightTime() && area.nightRisk ? Math.min(100, area.riskScore * area.nightRisk) : area.riskScore) }}
                >
                  {getLevel(isNightTime() && area.nightRisk ? Math.min(100, area.riskScore * area.nightRisk) : area.riskScore)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Safe Areas */}
        <div className="px-5 pb-5">
          <h3 className="text-sm font-bold text-foreground mb-2 px-1 flex items-center gap-1.5">
            <Shield className="h-4 w-4 text-[#34C759]" fill="currentColor" />
            Safer Areas Nearby
          </h3>
          <div className="space-y-2">
            {safeAreas.map((area, i) => (
              <div key={i} className="bg-white rounded-2xl p-3.5 border border-border/50 flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#34C759]/10 flex items-center justify-center shrink-0">
                  <span className="text-sm font-bold text-[#34C759]">{100 - area.riskScore}</span>
                </div>
                <div className="flex-1">
                  <span className="text-sm font-semibold text-foreground">{area.name}</span>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Safety score {100 - area.riskScore}/100 · {formatDistance(area.distance)} away
                  </p>
                </div>
                <span className="text-[10px] px-2 py-1 rounded-full bg-[#34C759]/10 text-[#34C759] font-bold">SAFE</span>
              </div>
            ))}
          </div>
        </div>

        {/* CCTV Surveillance Coverage */}
        {cctvEnabled && (
          <div className="px-5 pb-5">
            <div className="rounded-2xl bg-[#AF52DE]/8 border border-[#AF52DE]/15 p-4">
              <div className="flex items-center gap-2 mb-2">
                <Video className="h-5 w-5 text-[#AF52DE]" />
                <h3 className="text-sm font-bold text-foreground">CCTV Surveillance Coverage</h3>
              </div>
              <p className="text-xs text-muted-foreground mb-3">
                {nearbyCctvCount} CCTV cameras monitoring within 5km of your location. Areas with CCTV coverage are safer.
              </p>
              <button
                onClick={() => showScreen("nearby")}
                className="w-full h-9 rounded-xl bg-[#AF52DE] text-white text-xs font-bold active:scale-95 transition"
              >
                View All CCTV Cameras
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
