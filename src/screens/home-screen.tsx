"use client";

import { useEffect, useState } from "react";
import { Search, Mic, Share2, Route, MapPin, Phone, Layers, AlertTriangle, Sparkles, ChevronRight, Zap, Navigation, Loader2, Compass } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { MapboxMap, createEmojiMarker } from "@/components/app/mapbox-map";
import { getCurrentPosition } from "@/lib/config";
import { RISK_ZONES } from "@/lib/safety-data";
import { CCTV_CAMERAS } from "@/lib/cctv-data";
import { haversineDistance, getTimeGreeting, isNightTime } from "@/lib/geo";

export function HomeScreen() {
  const showScreen = useAppStore((s) => s.showScreen);
  const user = useAppStore((s) => s.user);
  const safetyScore = useAppStore((s) => s.safetyScore);
  const triggerSOS = useAppStore((s) => s.triggerSOS);
  const userLocation = useAppStore((s) => s.userLocation);
  const setUserLocation = useAppStore((s) => s.setUserLocation);
  const setSafetyScore = useAppStore((s) => s.setSafetyScore);
  const recentTrips = useAppStore((s) => s.recentTrips);
  const tripActive = useAppStore((s) => s.tripActive);
  const safetyLayers = useAppStore((s) => s.safetyLayers);
  const cctvEnabled = safetyLayers.find((l) => l.id === "cctv-coverage")?.enabled ?? false;
  const [userHeading, setUserHeading] = useState<number | null>(null);

  // Get user location on mount
  useEffect(() => {
    if (!userLocation) {
      getCurrentPosition().then((pos) => {
        if (pos) {
          setUserLocation({ lng: pos.coords.longitude, lat: pos.coords.latitude });
          if (pos.coords.heading !== null && pos.coords.heading !== undefined && !isNaN(pos.coords.heading)) {
            setUserHeading(pos.coords.heading);
          }
        } else {
          // Fallback to Delhi center (Connaught Place)
          setUserLocation({ lng: 77.219, lat: 28.6328 });
        }
      });
    }
  }, [userLocation, setUserLocation]);

  // Track heading changes continuously
  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        if (pos.coords.heading !== null && pos.coords.heading !== undefined && !isNaN(pos.coords.heading)) {
          setUserHeading(pos.coords.heading);
        }
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  // Calculate safety score based on nearest risk zones + time of day
  useEffect(() => {
    if (!userLocation) return;
    const isNight = isNightTime();
    let totalRisk = 0;
    let zonesNearby = 0;

    for (const zone of RISK_ZONES) {
      const dist = haversineDistance(userLocation.lat, userLocation.lng, zone.lat, zone.lng);
      const radius = zone.radius || 500; // 500m influence radius
      if (dist < radius) {
        // Closer = more influence
        const proximityFactor = 1 - dist / radius;
        // Apply night risk multiplier
        const nightMultiplier = isNight && zone.nightRisk ? zone.nightRisk : 1.0;
        totalRisk += zone.riskScore * proximityFactor * nightMultiplier;
        zonesNearby++;
      }
    }

    let score: number;
    if (zonesNearby === 0) {
      score = 95; // No risk zones nearby
    } else {
      const avgRisk = totalRisk / zonesNearby;
      // Time of day factor: night increases risk
      const timeFactor = isNight ? 1.2 : 1.0;
      score = Math.round(100 - avgRisk * 0.6 * timeFactor);
    }
    setSafetyScore(Math.max(20, Math.min(100, score)));
  }, [userLocation, setSafetyScore]);

  const quickActions = [
    { icon: Share2, label: "Share Live", color: "#5E5CE6", bg: "#5E5CE6", action: () => showScreen("live-location") },
    { icon: Route, label: "Safe Route", color: "#34C759", bg: "#34C759", action: () => showScreen("route") },
    { icon: MapPin, label: "Nearby", color: "#AF52DE", bg: "#AF52DE", action: () => showScreen("nearby") },
    { icon: Phone, label: "Helpline", color: "#FF9500", bg: "#FF9500", action: () => {} },
  ];

  // Risk zone markers for map
  const riskMarkers = RISK_ZONES.filter((z) => {
    if (!userLocation) return false;
    const R = 6371000;
    const dLat = ((z.lat - userLocation.lat) * Math.PI) / 180;
    const dLng = ((z.lng - userLocation.lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((userLocation.lat * Math.PI) / 180) *
        Math.cos((z.lat * Math.PI) / 180) *
        Math.sin(dLng / 2) ** 2;
    const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return dist < 3000; // within 3km
  }).map((z) => ({
    lng: z.lng,
    lat: z.lat,
    color: z.riskScore > 60 ? "#FF3B30" : z.riskScore > 40 ? "#FF9500" : "#FFCC00",
  }));

  // CCTV markers (only if layer enabled and within 3km)
  const cctvMarkers = cctvEnabled && userLocation
    ? CCTV_CAMERAS.filter((cam) => {
        const R = 6371000;
        const dLat = ((cam.lat - userLocation.lat) * Math.PI) / 180;
        const dLng = ((cam.lng - userLocation.lng) * Math.PI) / 180;
        const a =
          Math.sin(dLat / 2) ** 2 +
          Math.cos((userLocation.lat * Math.PI) / 180) *
            Math.cos((cam.lat * Math.PI) / 180) *
            Math.sin(dLng / 2) ** 2;
        const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return dist < 3000;
      }).map((cam) => ({
        lng: cam.lng,
        lat: cam.lat,
        element: createEmojiMarker("📹", 20),
        popup: `<div style="padding:4px 8px;text-align:center;"><strong>📹 ${cam.name}</strong><br><span style="font-size:11px;color:#666;">${cam.area}</span></div>`,
      }))
    : [];

  const mapMarkers = [
    ...(userLocation ? [{ lng: userLocation.lng, lat: userLocation.lat, color: "#5E5CE6" }] : []),
    ...riskMarkers,
    ...cctvMarkers,
  ];

  return (
    <div className="flex-1 flex flex-col bg-muted/30 overflow-y-auto no-scrollbar">
      {/* Active Trip Banner */}
      {tripActive && (
        <button
          onClick={() => showScreen("active-trip")}
          className="mx-5 mt-3 p-3 rounded-2xl bg-gradient-to-r from-[#34C759] to-[#2BB24C] text-white shadow-lg shadow-green-500/20 flex items-center justify-between active:scale-[0.98] transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <Navigation className="h-5 w-5 text-white" />
            </div>
            <div className="text-left">
              <p className="text-sm font-bold">Trip in Progress</p>
              <p className="text-xs opacity-90">Tap to view live tracking</p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 opacity-80" />
        </button>
      )}

      {/* Greeting */}
      <div className="px-5 pt-4 pb-3 bg-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">{getTimeGreeting()},</p>
            <h1 className="text-xl font-bold text-foreground">{user?.name?.split(" ")[0] || "User"} 👋</h1>
          </div>
          <button
            onClick={() => showScreen("profile")}
            className="w-11 h-11 rounded-full bg-gradient-to-br from-[#5E5CE6] to-[#AF52DE] text-white font-semibold flex items-center justify-center shadow-md"
          >
            {(user?.name?.[0] || "U").toUpperCase()}
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-5 pb-3 bg-white">
        <button
          onClick={() => showScreen("route")}
          className="w-full flex items-center gap-2 h-11 px-4 rounded-2xl bg-muted/60 border border-border text-sm text-muted-foreground/70 hover:bg-muted transition"
        >
          <Search className="h-5 w-5 text-muted-foreground" />
          <span className="flex-1 text-left">Search destination, plan safe route...</span>
          <Mic className="h-4.5 w-4.5 text-[#5E5CE6]" />
        </button>
      </div>

      {/* Map */}
      <div className="px-5 pb-3">
        <div className="relative h-52 rounded-3xl overflow-hidden shadow-sm bg-muted">
          {userLocation ? (
            <MapboxMap
              center={userLocation}
              zoom={13}
              markers={mapMarkers}
              showUserLocation
              userLocation={userLocation}
              userHeading={userHeading}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-[#5E5CE6]" />
            </div>
          )}
          <button
            onClick={() => showScreen("safety-layers")}
            className="absolute left-3 bottom-3 px-3 py-2 rounded-xl glass shadow-md flex items-center gap-1.5 text-xs font-semibold text-foreground hover:bg-white/95 transition"
          >
            <Layers className="h-3.5 w-3.5 text-[#5E5CE6]" />
            Safety Layers
          </button>
          <button
            onClick={() => showScreen("crime-risk")}
            className="absolute right-3 bottom-3 px-3 py-2 rounded-xl glass shadow-md flex items-center gap-1.5 text-xs font-semibold text-foreground hover:bg-white/95 transition"
          >
            <AlertTriangle className="h-3.5 w-3.5 text-[#FF3B30]" />
            Risk Map
          </button>
          {/* Compass / Heading indicator */}
          {userHeading !== null && (
            <div className="absolute right-3 top-3 w-12 h-12 rounded-full glass shadow-md flex flex-col items-center justify-center">
              <div
                className="relative w-8 h-8 flex items-center justify-center"
                style={{ transform: `rotate(${-userHeading}deg)` }}
              >
                <Compass className="h-8 w-8 text-[#5E5CE6]" />
              </div>
              <span className="text-[8px] font-bold text-foreground -mt-1">{Math.round(userHeading)}°</span>
            </div>
          )}
        </div>
      </div>

      {/* Safety Score Card */}
      <div className="px-5 pb-3">
        <div className={`rounded-3xl p-4 text-white shadow-lg relative overflow-hidden ${
          safetyScore >= 80 ? "bg-gradient-to-br from-[#34C759] to-[#2BB24C] shadow-green-500/20" :
          safetyScore >= 60 ? "bg-gradient-to-br from-[#FF9500] to-[#FF7A00] shadow-orange-500/20" :
          "bg-gradient-to-br from-[#FF3B30] to-[#FF6B5C] shadow-red-500/20"
        }`}>
          <div className="absolute top-0 right-0 w-28 h-28 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4" />
          <div className="relative flex items-center gap-4">
            {/* Circular Progress */}
            <div className="relative w-20 h-20 shrink-0">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="6" />
                <circle
                  cx="40" cy="40" r="34" fill="none" stroke="white" strokeWidth="6" strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 34}`}
                  strokeDashoffset={`${2 * Math.PI * 34 * (1 - safetyScore / 100)}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold leading-none">{safetyScore}</span>
                <span className="text-[10px] opacity-80">/ 100</span>
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                <span className="text-xs font-semibold uppercase tracking-wide opacity-90">
                  {safetyScore >= 80 ? "Safe Zone" : safetyScore >= 60 ? "Moderate Zone" : "Caution Zone"}
                </span>
              </div>
              <h3 className="text-lg font-bold leading-tight">
                {safetyScore >= 80 ? "You're in a safe area" : safetyScore >= 60 ? "Stay alert in this area" : "Exercise caution here"}
              </h3>
              <p className="text-xs opacity-80 mt-0.5">
                {userLocation ? `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}` : "Locating..."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-5 pb-3">
        <div className="grid grid-cols-4 gap-2">
          {quickActions.map((action, i) => (
            <button
              key={i}
              onClick={action.action}
              className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-white border border-border/50 hover:shadow-md transition active:scale-95"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${action.bg}15` }}
              >
                <action.icon className="h-5 w-5" style={{ color: action.color }} />
              </div>
              <span className="text-[11px] font-medium text-foreground text-center leading-tight">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* SOS Banner */}
      <div className="px-5 pb-3">
        <button
          onClick={triggerSOS}
          className="w-full p-4 rounded-3xl bg-gradient-to-r from-[#FF3B30] to-[#FF6B5C] text-white shadow-lg shadow-red-500/20 flex items-center justify-between hover:shadow-xl transition active:scale-[0.98]"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center animate-pulse-sos">
              <Zap className="h-6 w-6 text-white" fill="currentColor" />
            </div>
            <div className="text-left">
              <h3 className="text-base font-bold">Emergency SOS</h3>
              <p className="text-xs opacity-90">Tap to alert contacts instantly</p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 opacity-80" />
        </button>
      </div>

      {/* Recent Trips */}
      {recentTrips.length > 0 && (
        <div className="px-5 pb-3">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-foreground">Recent Trips</h3>
          </div>
          <div className="space-y-2">
            {recentTrips.map((trip) => (
              <div key={trip.id} className="bg-white rounded-2xl p-3 border border-border/50 flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#34C759]/10 flex items-center justify-center">
                  <Navigation className="h-5 w-5 text-[#34C759]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{trip.destination}</p>
                  <p className="text-xs text-muted-foreground">{trip.date} · {trip.duration} · {trip.distance}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-[#34C759]/10 flex items-center justify-center">
                  <span className="text-xs font-bold text-[#34C759]">{trip.score}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Assistant */}
      <div className="px-5 pb-5">
        <button
          onClick={() => showScreen("assistant")}
          className="w-full p-4 rounded-3xl bg-gradient-to-br from-[#5E5CE6] to-[#AF52DE] text-white shadow-lg shadow-[#5E5CE6]/20 flex items-center gap-3 hover:shadow-xl transition active:scale-[0.98]"
        >
          <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1 text-left">
            <h3 className="text-sm font-bold">AI Safety Assistant</h3>
            <p className="text-xs opacity-90">Ask me anything about your safety</p>
          </div>
          <ChevronRight className="h-5 w-5 opacity-80" />
        </button>
      </div>
    </div>
  );
}
