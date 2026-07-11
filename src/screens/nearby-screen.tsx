"use client";

import { useState, useEffect } from "react";
import { Star, Clock, MapPin, Phone, Navigation, Shield, Cross, Heart, Loader2, MapPinIcon } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { ScreenHeader } from "@/components/app/screen-header";
import { MapboxMap, createEmojiMarker } from "@/components/app/mapbox-map";
import { getCurrentPosition } from "@/lib/config";
import { formatDistance, haversineDistance } from "@/lib/geo";
import { SAFE_PLACES, PLACE_ICONS, PLACE_COLORS } from "@/lib/safety-data";

interface NearbyPlace {
  id: number | string;
  name: string;
  type: "police" | "hospital" | "metro";
  lat: number;
  lng: number;
  distance: number;
  icon: string;
}

const filterConfig = [
  { id: "police" as const, label: "Police", icon: Shield, color: "#5E5CE6", emoji: "🚔" },
  { id: "hospital" as const, label: "Hospitals", icon: Cross, color: "#FF3B30", emoji: "🏥" },
  { id: "metro" as const, label: "Metro", icon: Heart, color: "#FF9500", emoji: "🚇" },
];

export function NearbyScreen() {
  const nearbyFilter = useAppStore((s) => s.nearbyFilter);
  const setNearbyFilter = useAppStore((s) => s.setNearbyFilter);
  const userLocation = useAppStore((s) => s.userLocation);
  const setUserLocation = useAppStore((s) => s.setUserLocation);

  const [places, setPlaces] = useState<NearbyPlace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [usingFallback, setUsingFallback] = useState(false);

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

  // Fetch places when location or filter changes
  useEffect(() => {
    if (!userLocation) return;
    fetchPlaces();
  }, [userLocation]);

  const fetchPlaces = async () => {
    if (!userLocation) return;
    setLoading(true);
    setError("");

    try {
      // Try Overpass API first (real-time data)
      const resp = await fetch(
        `/api/places?lat=${userLocation.lat}&lng=${userLocation.lng}&radius=3000`
      );
      const data = await resp.json();

      if (data.places && data.places.length > 0) {
        setPlaces(data.places);
        setUsingFallback(false);
      } else {
        // Fallback to seeded safe places data
        const fallbackPlaces = SAFE_PLACES.map((p, i) => ({
          id: i,
          name: p.name,
          type: p.type,
          lat: p.lat,
          lng: p.lng,
          icon: PLACE_ICONS[p.type],
          distance: haversineDistance(userLocation.lat, userLocation.lng, p.lat, p.lng),
        })).sort((a, b) => a.distance - b.distance);
        setPlaces(fallbackPlaces);
        setUsingFallback(true);
      }
    } catch {
      // Fallback to seeded data on error
      const fallbackPlaces = SAFE_PLACES.map((p, i) => ({
        id: i,
        name: p.name,
        type: p.type,
        lat: p.lat,
        lng: p.lng,
        icon: PLACE_ICONS[p.type],
        distance: haversineDistance(userLocation.lat, userLocation.lng, p.lat, p.lng),
      })).sort((a, b) => a.distance - b.distance);
      setPlaces(fallbackPlaces);
      setUsingFallback(true);
    } finally {
      setLoading(false);
    }
  };

  const filteredPlaces = places.filter((p) => p.type === nearbyFilter);
  const currentFilter = filterConfig.find((f) => f.id === nearbyFilter)!;

  const mapMarkers = [
    ...(userLocation ? [{ lng: userLocation.lng, lat: userLocation.lat, color: "#5E5CE6" }] : []),
    ...filteredPlaces.map((p) => ({
      lng: p.lng,
      lat: p.lat,
      element: createEmojiMarker(p.icon, 28),
      popup: `<div style="text-align:center;padding:4px 8px;">
        <strong style="display:block;margin-bottom:4px;">${p.icon} ${p.name}</strong>
        <span style="font-size:12px;color:#666;">${formatDistance(p.distance)} away</span>
        <br><a href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}" target="_blank" style="display:inline-block;margin-top:6px;padding:4px 12px;background:#5E5CE6;color:white;border-radius:8px;text-decoration:none;font-size:12px;">Directions</a>
      </div>`,
    })),
  ];

  const fitBounds: [[number, number], [number, number]] | null =
    userLocation && filteredPlaces.length > 0
      ? [
          [
            Math.min(userLocation.lng, ...filteredPlaces.map((p) => p.lng)),
            Math.min(userLocation.lat, ...filteredPlaces.map((p) => p.lat)),
          ],
          [
            Math.max(userLocation.lng, ...filteredPlaces.map((p) => p.lng)),
            Math.max(userLocation.lat, ...filteredPlaces.map((p) => p.lat)),
          ],
        ]
      : null;

  return (
    <div className="flex-1 flex flex-col bg-muted/30 overflow-hidden">
      <ScreenHeader title="Nearby Safe Places" />

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {/* Map */}
        <div className="px-5 pt-3 pb-3">
          <div className="relative h-44 rounded-3xl overflow-hidden shadow-sm bg-muted">
            {userLocation ? (
              <MapboxMap
                center={userLocation}
                zoom={13}
                markers={mapMarkers}
                fitBounds={fitBounds}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-[#5E5CE6]" />
              </div>
            )}
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="px-5 pb-3">
          <div className="flex gap-2">
            {filterConfig.map((filter) => (
              <button
                key={filter.id}
                onClick={() => setNearbyFilter(filter.id)}
                className={`flex-1 h-11 rounded-2xl flex items-center justify-center gap-1.5 text-xs font-semibold transition active:scale-95 ${
                  nearbyFilter === filter.id
                    ? "text-white shadow-md"
                    : "bg-white border border-border text-foreground"
                }`}
                style={
                  nearbyFilter === filter.id
                    ? { backgroundColor: filter.color, boxShadow: `0 4px 12px ${filter.color}30` }
                    : {}
                }
              >
                <span className="text-sm">{filter.emoji}</span>
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Fallback notice */}
        {usingFallback && !loading && (
          <div className="px-5 pb-2">
            <div className="px-3 py-2 rounded-xl bg-[#FF9500]/10 border border-[#FF9500]/20 text-xs text-[#FF9500] flex items-center gap-1.5">
              <MapPinIcon className="h-3.5 w-3.5" />
              Showing saved safe places (live data unavailable)
            </div>
          </div>
        )}

        {/* Results Count */}
        <div className="px-5 pb-2">
          <p className="text-xs text-muted-foreground">
            {loading ? (
              "Searching nearby..."
            ) : (
              <>
                <span className="font-semibold text-foreground">{filteredPlaces.length}</span>{" "}
                {currentFilter.label.toLowerCase()} found near you
              </>
            )}
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="px-5 py-8 flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#5E5CE6]" />
            <p className="text-sm text-muted-foreground">Finding nearby safe places...</p>
          </div>
        )}

        {/* Places List */}
        {!loading && filteredPlaces.length > 0 && (
          <div className="px-5 pb-5 space-y-2.5">
            {filteredPlaces.map((place) => (
              <div key={place.id} className="bg-white rounded-2xl p-3.5 border border-border/50">
                <div className="flex items-start gap-3">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl shrink-0"
                    style={{ backgroundColor: `${PLACE_COLORS[place.type]}15` }}
                  >
                    {place.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-foreground leading-tight">{place.name}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <MapPin className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{formatDistance(place.distance)} away</span>
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      <Clock className="h-3 w-3 text-[#34C759]" />
                      <span className="text-xs font-medium text-[#34C759]">Open 24/7</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <a
                    href="tel:112"
                    className="flex-1 h-9 rounded-xl bg-muted/60 text-foreground text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-muted transition"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Call
                  </a>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 h-9 rounded-xl text-white text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition"
                    style={{ backgroundColor: PLACE_COLORS[place.type] }}
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Directions
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredPlaces.length === 0 && (
          <div className="px-5 py-12 flex flex-col items-center gap-3">
            <MapPin className="h-12 w-12 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">No {currentFilter.label.toLowerCase()} found nearby</p>
          </div>
        )}
      </div>
    </div>
  );
}
