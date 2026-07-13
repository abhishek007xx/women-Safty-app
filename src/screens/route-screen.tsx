"use client";

import { useState, useEffect, useRef } from "react";
import { MapPin, Navigation, Footprints, Car, Bus, Shield, Leaf, AlertTriangle, Search, Loader2, X, Clock } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { ScreenHeader } from "@/components/app/screen-header";
import { MapboxMap, createEmojiMarker, type RouteData } from "@/components/app/mapbox-map";
import { getCurrentPosition } from "@/lib/config";
import { calculateRouteSafety, getSafetyColor, getSafetyLabel, getSafetyDescription, formatDistance, formatDuration, haversineDistance } from "@/lib/geo";
import { RISK_ZONES } from "@/lib/safety-data";

interface GeocodeResult {
  id: string;
  name: string;
  fullName: string;
  lng: number;
  lat: number;
  type: string;
}

interface RouteOption {
  id: string;
  coordinates: [number, number][];
  color: string;
  score: number;
  distance: number;
  duration: number;
  selected: boolean;
  name: string;
  badge: string;
}

export function RouteScreen() {
  const showScreen = useAppStore((s) => s.showScreen);
  const destination = useAppStore((s) => s.destination);
  const setDestination = useAppStore((s) => s.setDestination);
  const transportMode = useAppStore((s) => s.transportMode);
  const setTransportMode = useAppStore((s) => s.setTransportMode);
  const userLocation = useAppStore((s) => s.userLocation);
  const setUserLocation = useAppStore((s) => s.setUserLocation);
  const startActiveTrip = useAppStore((s) => s.startActiveTrip);

  const [searchQuery, setSearchQuery] = useState(destination || "");
  const [searchResults, setSearchResults] = useState<GeocodeResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [searching, setSearching] = useState(false);
  const [selectedDest, setSelectedDest] = useState<GeocodeResult | null>(null);
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [selectedRoute, setSelectedRoute] = useState(0);
  const [loadingRoutes, setLoadingRoutes] = useState(false);
  const [error, setError] = useState("");
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const modes = [
    { id: "walking" as const, icon: Footprints, label: "Walk" },
    { id: "driving" as const, icon: Car, label: "Cab" },
    { id: "transit" as const, icon: Bus, label: "Transit" },
  ];

  // Get user location on mount
  useEffect(() => {
    if (!userLocation) {
      getCurrentPosition().then((pos) => {
        if (pos) {
          setUserLocation({ lng: pos.coords.longitude, lat: pos.coords.latitude });
        } else {
          // Fallback to Delhi center
          setUserLocation({ lng: 77.219, lat: 28.6328 });
        }
      });
    }
  }, [userLocation, setUserLocation]);

  // Debounced search as user types
  useEffect(() => {
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    if (!searchQuery.trim() || searchQuery.length < 3) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const resp = await fetch(`/api/geocode?q=${encodeURIComponent(searchQuery)}`);
        const data = await resp.json();
        setSearchResults(data.results || []);
        setShowResults(true);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, [searchQuery]);

  // Fetch routes when destination is selected
  const findRoutes = async (dest: GeocodeResult) => {
    if (!userLocation) {
      setError("Unable to get your location. Please enable location services.");
      return;
    }
    setLoadingRoutes(true);
    setError("");
    setRoutes([]);

    try {
      const resp = await fetch(
        `/api/directions?startLng=${userLocation.lng}&startLat=${userLocation.lat}&endLng=${dest.lng}&endLat=${dest.lat}&mode=${transportMode}`
      );
      const data = await resp.json();

      if (!data.routes || data.routes.length === 0) {
        setError("No routes found. Try a different destination.");
        setLoadingRoutes(false);
        return;
      }

      const routeOptions: RouteOption[] = data.routes.slice(0, 3).map((r: RouteOption, i: number) => {
        const score = calculateRouteSafety(r.coordinates, RISK_ZONES);
        const color = getSafetyColor(score);
        const labels = ["Safest Route", "Fastest Route", "Alternative Route"];
        const badges = ["Recommended", "Faster", "Scenic"];
        return {
          ...r,
          color,
          score,
          selected: i === 0,
          name: labels[i] || `Route ${i + 1}`,
          badge: badges[i] || "Option",
        };
      });

      // Sort by safety score to put safest first
      routeOptions.sort((a, b) => b.score - a.score);
      routeOptions.forEach((r, i) => (r.selected = i === 0));

      setRoutes(routeOptions);
      setSelectedRoute(0);
    } catch {
      setError("Failed to calculate routes. Please try again.");
    } finally {
      setLoadingRoutes(false);
    }
  };

  const selectDestResult = (result: GeocodeResult) => {
    setSelectedDest(result);
    setSearchQuery(result.fullName);
    setShowResults(false);
    setDestination(result.name);
    findRoutes(result);
  };

  const selectRoute = (index: number) => {
    setSelectedRoute(index);
    setRoutes((prev) => prev.map((r, i) => ({ ...r, selected: i === index })));
  };

  const mapRoutes: RouteData[] = routes.map((r) => ({
    id: r.id,
    coordinates: r.coordinates,
    color: r.color,
    selected: r.selected,
  }));

  const mapMarkers = userLocation && selectedDest
    ? [
        { lng: userLocation.lng, lat: userLocation.lat, color: "#5E5CE6" },
        { lng: selectedDest.lng, lat: selectedDest.lat, color: "#FF3B30" },
      ]
    : userLocation
    ? [{ lng: userLocation.lng, lat: userLocation.lat, color: "#5E5CE6" }]
    : [];

  const fitBounds: [[number, number], [number, number]] | null =
    userLocation && selectedDest
      ? [
          [Math.min(userLocation.lng, selectedDest.lng), Math.min(userLocation.lat, selectedDest.lat)],
          [Math.max(userLocation.lng, selectedDest.lng), Math.max(userLocation.lat, selectedDest.lat)],
        ]
      : null;

  const handleStartTrip = () => {
    if (routes[selectedRoute]) {
      startActiveTrip(routes[selectedRoute].coordinates, selectedDest?.name || "Destination");
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-muted/30 overflow-hidden">
      <ScreenHeader title="Safe Route" />

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {/* Map */}
        <div className="px-5 pt-3 pb-4">
          <div className="relative h-56 rounded-3xl overflow-hidden shadow-sm bg-muted">
            {userLocation ? (
              <MapboxMap
                center={userLocation}
                zoom={13}
                routes={mapRoutes}
                markers={mapMarkers}
                fitBounds={fitBounds}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-[#5E5CE6]" />
              </div>
            )}

            {/* From/To overlay */}
            {selectedDest && userLocation && (
              <div className="absolute left-3 right-3 bottom-3 glass rounded-2xl p-3 shadow-md">
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-center pt-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#5E5CE6] border-2 border-white shadow" />
                    <div className="w-0.5 h-5 bg-border" />
                    <MapPin className="h-4 w-4 text-red-500" fill="currentColor" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-2">
                    <div>
                      <p className="text-[10px] text-muted-foreground font-semibold uppercase">From</p>
                      <p className="text-xs font-semibold text-foreground truncate">Your Current Location</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground font-semibold uppercase">To</p>
                      <p className="text-xs font-semibold text-foreground truncate">{selectedDest.name}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Destination Search */}
        <div className="px-5 pb-3 relative">
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1.5 block">Where are you going?</label>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground" />
            <input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSelectedDest(null);
                setRoutes([]);
              }}
              onFocus={() => showResults && setShowResults(true)}
              placeholder="Search for a place, address..."
              className="w-full h-11 pl-10 pr-10 rounded-2xl bg-white border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#5E5CE6]/30 focus:border-[#5E5CE6] transition"
            />
            {searching && (
              <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-[#5E5CE6]" />
            )}
            {searchQuery && !searching && (
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedDest(null);
                  setRoutes([]);
                  setSearchResults([]);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-full hover:bg-muted"
              >
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            )}
          </div>

          {/* Search Results Dropdown */}
          {showResults && searchResults.length > 0 && (
            <div className="absolute left-5 right-5 top-full mt-1 bg-white rounded-2xl border border-border shadow-lg z-20 max-h-64 overflow-y-auto no-scrollbar">
              {searchResults.map((result) => (
                <button
                  key={result.id}
                  onClick={() => selectDestResult(result)}
                  className="w-full flex items-center gap-3 p-3 hover:bg-muted/50 transition text-left border-b border-border/40 last:border-0"
                >
                  <MapPin className="h-4 w-4 text-[#5E5CE6] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground truncate">{result.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{result.fullName}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Transport Modes */}
        <div className="px-5 pb-4">
          <div className="flex gap-2">
            {modes.map((mode) => (
              <button
                key={mode.id}
                onClick={() => setTransportMode(mode.id)}
                className={`flex-1 h-12 rounded-2xl flex items-center justify-center gap-1.5 text-sm font-semibold transition active:scale-95 ${
                  transportMode === mode.id
                    ? "bg-[#5E5CE6] text-white shadow-md shadow-[#5E5CE6]/30"
                    : "bg-white border border-border text-foreground"
                }`}
              >
                <mode.icon className="h-4 w-4" />
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="px-5 pb-3">
            <div className="px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-sm flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          </div>
        )}

        {/* Loading Routes */}
        {loadingRoutes && (
          <div className="px-5 pb-4 flex items-center justify-center gap-2 py-8">
            <Loader2 className="h-5 w-5 animate-spin text-[#5E5CE6]" />
            <span className="text-sm text-muted-foreground">Calculating safe routes...</span>
          </div>
        )}

        {/* Route Options */}
        {routes.length > 0 && !loadingRoutes && (
          <div className="px-5 pb-3">
            <h3 className="text-sm font-bold text-foreground mb-2 px-1">Route Options ({routes.length})</h3>
            <div className="space-y-2.5">
              {routes.map((route, idx) => (
                <button
                  key={route.id}
                  onClick={() => selectRoute(idx)}
                  className={`w-full p-4 rounded-2xl border-2 transition text-left ${
                    selectedRoute === idx
                      ? "border-[#5E5CE6] bg-white shadow-md"
                      : "border-border/50 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${route.color}15` }}>
                        <Shield className="h-4 w-4" style={{ color: route.color }} fill="currentColor" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-foreground">{route.name}</span>
                          <span
                            className="text-[10px] px-1.5 py-0.5 rounded-full font-semibold text-white"
                            style={{ backgroundColor: route.color }}
                          >
                            {route.badge}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {getSafetyLabel(route.score)} · {getSafetyDescription(route.score)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-foreground">{formatDuration(route.duration)}</p>
                      <p className="text-xs text-muted-foreground">{formatDistance(route.distance)}</p>
                      <p className="text-[10px] text-muted-foreground/70 mt-0.5">
                        Arrive {new Date(Date.now() + route.duration * 1000).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-border/40">
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-bold" style={{ color: route.color }}>{route.score}</span>
                      <span className="text-[10px] text-muted-foreground">/100 safety</span>
                    </div>
                    {route.score >= 80 && (
                      <div className="flex items-center gap-1 ml-auto text-[#34C759]">
                        <Leaf className="h-3 w-3" />
                        <span className="text-[10px] font-semibold">Well-lit</span>
                      </div>
                    )}
                    {route.score < 60 && (
                      <div className="flex items-center gap-1 ml-auto text-[#FF9500]">
                        <AlertTriangle className="h-3 w-3" />
                        <span className="text-[10px] font-semibold">Caution</span>
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Trip Info */}
        {routes.length > 0 && !loadingRoutes && (
          <div className="px-5 pb-4">
            <div className="rounded-2xl bg-[#5E5CE6]/8 border border-[#5E5CE6]/15 p-4 flex items-start gap-3">
              <Shield className="h-5 w-5 text-[#5E5CE6] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-foreground">Live Safety Monitoring</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Once you start, we&apos;ll track your GPS, monitor route deviations, and alert your contacts if anything seems wrong.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Start Navigation */}
      <div className="px-5 py-3 bg-white border-t border-border/50 safe-bottom">
        <button
          onClick={handleStartTrip}
          disabled={routes.length === 0 || loadingRoutes}
          className="w-full h-12 rounded-2xl bg-[#5E5CE6] text-white font-semibold text-[15px] shadow-lg shadow-[#5E5CE6]/30 hover:bg-[#4F4FD6] active:scale-[0.98] transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:shadow-none"
        >
          <Navigation className="h-5 w-5" />
          {routes.length > 0 ? "Start Safe Trip" : "Search Destination First"}
        </button>
      </div>
    </div>
  );
}
