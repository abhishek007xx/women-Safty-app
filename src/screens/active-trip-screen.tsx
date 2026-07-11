"use client";

import { useState, useEffect, useRef } from "react";
import { Navigation, Clock, Gauge, Route as RouteIcon, MapPin, AlertTriangle, Shield, Phone, ChevronDown, ChevronUp } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { MapboxMap, createEmojiMarker } from "@/components/app/mapbox-map";
import { getCurrentPosition } from "@/lib/config";
import { haversineDistance, getMinDistanceToRoute, formatDistance } from "@/lib/geo";

export function ActiveTripScreen() {
  const tripRoute = useAppStore((s) => s.tripRoute);
  const tripStartTime = useAppStore((s) => s.tripStartTime);
  const tripDistance = useAppStore((s) => s.tripDistance);
  const tripSpeed = useAppStore((s) => s.tripSpeed);
  const destination = useAppStore((s) => s.destination);
  const endActiveTrip = useAppStore((s) => s.endActiveTrip);
  const updateTripStats = useAppStore((s) => s.updateTripStats);
  const setTripTimer = useAppStore((s) => s.setTripTimer);
  const showScreen = useAppStore((s) => s.showScreen);
  const triggerSOS = useAppStore((s) => s.triggerSOS);

  const [currentPos, setCurrentPos] = useState<{ lng: number; lat: number } | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [deviation, setDeviation] = useState(0);
  const [showInfo, setShowInfo] = useState(true);
  const [warning, setWarning] = useState("");
  const watchIdRef = useRef<number | null>(null);
  const locationHistoryRef = useRef<{ lng: number; lat: number; speed: number; timestamp: number }[]>([]);
  const totalDistanceRef = useRef(0);

  // Start GPS tracking
  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { longitude, latitude, speed } = pos.coords;
        const now = Date.now();
        const newSpeed = speed ? speed * 3.6 : 0; // m/s to km/h

        setCurrentPos({ lng: longitude, lat: latitude });

        // Calculate distance traveled
        if (locationHistoryRef.current.length > 0) {
          const lastLoc = locationHistoryRef.current[locationHistoryRef.current.length - 1];
          totalDistanceRef.current += haversineDistance(lastLoc.lat, lastLoc.lng, latitude, longitude);
        }

        locationHistoryRef.current.push({ lng: longitude, lat: latitude, speed: newSpeed, timestamp: now });

        // Update trip stats
        updateTripStats(newSpeed, totalDistanceRef.current);

        // Check route deviation
        if (tripRoute && tripRoute.length > 0) {
          const minDist = getMinDistanceToRoute(longitude, latitude, tripRoute);
          setDeviation(minDist);
          if (minDist > 200) {
            setWarning(`You've deviated ${Math.round(minDist)}m from your planned route. Consider returning to the safe route.`);
          } else {
            setWarning("");
          }
        }

        // Check unexpected stop (speed < 1 km/h for more than 3 min)
        if (newSpeed < 1 && locationHistoryRef.current.length > 5) {
          const firstStop = locationHistoryRef.current.find((loc) => loc.speed < 1);
          if (firstStop && now - firstStop.timestamp > 180000) {
            setWarning("You've been stopped for a while. Are you okay? Tap SOS if you need help.");
          }
        }
      },
      (err) => console.error("GPS error:", err),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [tripRoute]);

  // Timer
  useEffect(() => {
    if (!tripStartTime) return;
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - tripStartTime) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [tripStartTime]);

  const formatTime = (seconds: number) => {
    const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
    const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  const mapRoutes = tripRoute
    ? [{ id: "active-route", coordinates: tripRoute, color: "#34C759", selected: true }]
    : [];

  const markers = currentPos
    ? [{ lng: currentPos.lng, lat: currentPos.lat, color: "#5E5CE6" }]
    : [];

  // Add destination marker if route exists
  if (tripRoute && tripRoute.length > 0) {
    const dest = tripRoute[tripRoute.length - 1];
    markers.push({ lng: dest[0], lat: dest[1], color: "#FF3B30" });
  }

  const destDistance = currentPos && tripRoute && tripRoute.length > 0
    ? haversineDistance(currentPos.lat, currentPos.lng, tripRoute[tripRoute.length - 1][1], tripRoute[tripRoute.length - 1][0])
    : 0;

  return (
    <div className="flex-1 flex flex-col bg-[#0a0e1a] overflow-hidden relative">
      {/* Full Screen Map */}
      <div className="absolute inset-0">
        {currentPos ? (
          <MapboxMap
            center={currentPos}
            zoom={16}
            routes={mapRoutes}
            markers={markers}
            style="mapbox://styles/mapbox/streets-v12"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-muted">
            <div className="text-center">
              <Navigation className="h-12 w-12 text-[#5E5CE6] animate-pulse mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">Starting GPS tracking...</p>
            </div>
          </div>
        )}
      </div>

      {/* Top Bar - Trip Active */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-4 pb-2">
        <div className="px-4 py-2.5 rounded-2xl glass shadow-lg flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#34C759] animate-pulse" />
            <span className="text-sm font-bold text-[#34C759]">Trip Active</span>
          </div>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-sm font-semibold text-foreground font-mono">{formatTime(elapsed)}</span>
          </div>
        </div>
        <button
          onClick={triggerSOS}
          className="w-12 h-12 rounded-full bg-[#FF3B30] flex items-center justify-center shadow-lg shadow-red-500/40 active:scale-95 transition"
        >
          <span className="text-white font-bold text-xs">SOS</span>
        </button>
      </div>

      {/* Warning Banner */}
      {warning && (
        <div className="relative z-10 mx-4 mt-2 p-3 rounded-2xl bg-[#FF9500] text-white shadow-lg flex items-start gap-2 animate-fade-in">
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-xs font-semibold">{warning}</p>
          </div>
          <button onClick={() => setWarning("")} className="text-white/80 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* Bottom Info Panel */}
      <div className="relative z-10 mt-auto">
        {/* Collapse toggle */}
        <div className="flex justify-center pb-1">
          <button
            onClick={() => setShowInfo(!showInfo)}
            className="px-3 py-1 rounded-full glass shadow flex items-center gap-1 text-xs font-medium text-foreground"
          >
            {showInfo ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            {showInfo ? "Hide" : "Show"} Details
          </button>
        </div>

        {showInfo && (
          <div className="bg-white rounded-t-3xl shadow-2xl px-5 pt-4 pb-5 animate-slide-up">
            {/* Destination */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex flex-col items-center pt-1">
                <div className="w-2.5 h-2.5 rounded-full bg-[#5E5CE6] border-2 border-white shadow" />
                <div className="w-0.5 h-6 bg-border" />
                <MapPin className="h-4 w-4 text-red-500" fill="currentColor" />
              </div>
              <div className="flex-1 min-w-0 space-y-2">
                <div>
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase">From</p>
                  <p className="text-xs font-semibold text-foreground truncate">Current Location</p>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase">To</p>
                  <p className="text-xs font-semibold text-foreground truncate">{destination}</p>
                </div>
              </div>
              {destDistance > 0 && (
                <div className="text-right">
                  <p className="text-lg font-bold text-[#5E5CE6]">{formatDistance(destDistance)}</p>
                  <p className="text-[10px] text-muted-foreground">to destination</p>
                </div>
              )}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="bg-muted/50 rounded-2xl p-3 text-center">
                <Gauge className="h-5 w-5 text-[#5E5CE6] mx-auto mb-1" />
                <p className="text-xl font-bold text-foreground">{tripSpeed.toFixed(1)}</p>
                <p className="text-[10px] text-muted-foreground font-medium">km/h</p>
              </div>
              <div className="bg-muted/50 rounded-2xl p-3 text-center">
                <RouteIcon className="h-5 w-5 text-[#34C759] mx-auto mb-1" />
                <p className="text-xl font-bold text-foreground">{(tripDistance / 1000).toFixed(2)}</p>
                <p className="text-[10px] text-muted-foreground font-medium">km traveled</p>
              </div>
              <div className="bg-muted/50 rounded-2xl p-3 text-center">
                <Clock className="h-5 w-5 text-[#AF52DE] mx-auto mb-1" />
                <p className="text-xl font-bold text-foreground font-mono">{formatTime(elapsed).slice(3)}</p>
                <p className="text-[10px] text-muted-foreground font-medium">elapsed</p>
              </div>
            </div>

            {/* Deviation Indicator */}
            {tripRoute && (
              <div className="flex items-center gap-2 mb-4 px-3 py-2 rounded-xl bg-muted/40">
                <Shield className={`h-4 w-4 ${deviation < 200 ? "text-[#34C759]" : "text-[#FF9500]"}`} />
                <span className="text-xs text-muted-foreground">
                  {deviation < 200
                    ? "On safe route"
                    : `${Math.round(deviation)}m off route`}
                </span>
                <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden ml-2">
                  <div
                    className={`h-full rounded-full transition-all ${deviation < 200 ? "bg-[#34C759] w-full" : "bg-[#FF9500]"}`}
                    style={{ width: `${Math.max(10, 100 - (deviation / 10))}%` }}
                  />
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2">
              <a
                href="tel:112"
                className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center active:scale-95 transition"
              >
                <Phone className="h-5 w-5 text-[#FF3B30]" />
              </a>
              <button
                onClick={endActiveTrip}
                className="flex-1 h-12 rounded-2xl bg-[#FF3B30] text-white font-bold text-base shadow-lg shadow-red-500/30 active:scale-[0.98] transition"
              >
                End Trip
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
