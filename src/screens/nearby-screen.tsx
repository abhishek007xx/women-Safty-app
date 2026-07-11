"use client";

import { useState, useEffect } from "react";
import { Star, Clock, MapPin, Phone, Navigation, Shield, Cross, Heart, Loader2, MapPinIcon, Video, Cctv } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { ScreenHeader } from "@/components/app/screen-header";
import { MapboxMap, createEmojiMarker } from "@/components/app/mapbox-map";
import { getCurrentPosition } from "@/lib/config";
import { formatDistance, haversineDistance } from "@/lib/geo";
import { SAFE_PLACES, PLACE_ICONS, PLACE_COLORS } from "@/lib/safety-data";
import { CCTV_CAMERAS, CCTV_TYPE_INFO, type CctvCamera } from "@/lib/cctv-data";

type FilterType = "police" | "hospital" | "metro" | "cctv";

interface NearbyPlace {
  id: number | string;
  name: string;
  type: string;
  lat: number;
  lng: number;
  distance: number;
  icon: string;
  color?: string;
  area?: string;
  subtype?: string;
}

const filterConfig: { id: FilterType; label: string; emoji: string; color: string }[] = [
  { id: "police", label: "Police", emoji: "🚔", color: "#5E5CE6" },
  { id: "hospital", label: "Hospitals", emoji: "🏥", color: "#FF3B30" },
  { id: "metro", label: "Metro", emoji: "🚇", color: "#FF9500" },
  { id: "cctv", label: "CCTV", emoji: "📹", color: "#AF52DE" },
];

export function NearbyScreen() {
  const nearbyFilter = useAppStore((s) => s.nearbyFilter) as FilterType;
  const setNearbyFilter = useAppStore((s) => s.setNearbyFilter) as (f: FilterType) => void;
  const userLocation = useAppStore((s) => s.userLocation);
  const setUserLocation = useAppStore((s) => s.setUserLocation);

  const [places, setPlaces] = useState<NearbyPlace[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  // Get user location on mount
  useEffect(() => {
    if (!userLocation) {
      getCurrentPosition().then((pos) => {
        if (pos) {
          setUserLocation({ lng: pos.coords.longitude, lat: pos.coords.latitude });
        } else {
          // Fallback to Delhi center (Connaught Place)
          setUserLocation({ lng: 77.219, lat: 28.6328 });
        }
      });
    }
  }, [userLocation, setUserLocation]);

  // Fetch places when location changes (skip if CCTV filter is active)
  useEffect(() => {
    if (!userLocation) return;
    if (nearbyFilter === "cctv") {
      // CCTV comes from hardcoded data
      setLoading(false);
      return;
    }
    fetchPlaces();
  }, [userLocation, nearbyFilter]);

  const fetchPlaces = async () => {
    if (!userLocation) return;
    setLoading(true);

    try {
      const resp = await fetch(
        `/api/places?lat=${userLocation.lat}&lng=${userLocation.lng}&radius=5000&type=${nearbyFilter}`
      );
      const data = await resp.json();

      if (data.places && data.places.length > 0) {
        setPlaces(data.places);
        setUsingFallback(false);
      } else {
        // Fallback to seeded safe places data
        loadFallbackPlaces();
      }
    } catch {
      loadFallbackPlaces();
    } finally {
      setLoading(false);
    }
  };

  const loadFallbackPlaces = () => {
    if (!userLocation) return;
    const typeMap: Record<string, "police" | "hospital" | "metro"> = {
      police: "police",
      hospital: "hospital",
      metro: "metro",
    };
    const targetType = typeMap[nearbyFilter];
    if (!targetType) return;

    const fallbackPlaces = SAFE_PLACES.filter((p) => p.type === targetType)
      .map((p, i) => ({
        id: i,
        name: p.name,
        type: p.type,
        lat: p.lat,
        lng: p.lng,
        icon: PLACE_ICONS[p.type],
        color: PLACE_COLORS[p.type],
        distance: haversineDistance(userLocation.lat, userLocation.lng, p.lat, p.lng),
      }))
      .sort((a, b) => a.distance - b.distance);
    setPlaces(fallbackPlaces);
    setUsingFallback(true);
  };

  // Get CCTV cameras sorted by distance (from hardcoded data)
  const getCctvPlaces = (): NearbyPlace[] => {
    if (!userLocation) return [];
    return CCTV_CAMERAS.map((cam) => ({
      id: cam.id,
      name: cam.name,
      type: "cctv",
      lat: cam.lat,
      lng: cam.lng,
      icon: CCTV_TYPE_INFO[cam.type].icon,
      color: CCTV_TYPE_INFO[cam.type].color,
      distance: haversineDistance(userLocation.lat, userLocation.lng, cam.lat, cam.lng),
      area: cam.area,
      subtype: cam.type,
    }))
      .filter((c) => c.distance < 10000) // within 10km
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 30); // show nearest 30
  };

  const displayPlaces = nearbyFilter === "cctv" ? getCctvPlaces() : places.filter((p) => p.type === nearbyFilter);
  const currentFilter = filterConfig.find((f) => f.id === nearbyFilter)!;

  const mapMarkers = [
    ...(userLocation ? [{ lng: userLocation.lng, lat: userLocation.lat, color: "#5E5CE6" }] : []),
    ...displayPlaces.map((p) => ({
      lng: p.lng,
      lat: p.lat,
      element: createEmojiMarker(p.icon, 26),
      popup: `<div style="text-align:center;padding:4px 8px;min-width:140px;">
        <strong style="display:block;margin-bottom:4px;">${p.icon} ${p.name}</strong>
        ${p.area ? `<span style="font-size:11px;color:#666;display:block;margin-bottom:2px;">${p.area}</span>` : ""}
        <span style="font-size:12px;color:#666;">${formatDistance(p.distance)} away</span>
        <br><a href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}" target="_blank" style="display:inline-block;margin-top:6px;padding:4px 12px;background:#5E5CE6;color:white;border-radius:8px;text-decoration:none;font-size:12px;">Directions</a>
      </div>`,
    })),
  ];

  const fitBounds: [[number, number], [number, number]] | null =
    userLocation && displayPlaces.length > 0
      ? [
          [
            Math.min(userLocation.lng, ...displayPlaces.map((p) => p.lng)),
            Math.min(userLocation.lat, ...displayPlaces.map((p) => p.lat)),
          ],
          [
            Math.max(userLocation.lng, ...displayPlaces.map((p) => p.lng)),
            Math.max(userLocation.lat, ...displayPlaces.map((p) => p.lat)),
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
            {/* CCTV count badge */}
            {nearbyFilter === "cctv" && displayPlaces.length > 0 && (
              <div className="absolute top-3 left-3 px-3 py-1.5 rounded-full bg-[#AF52DE] text-white text-xs font-semibold shadow-md flex items-center gap-1.5">
                <Video className="h-3.5 w-3.5" />
                {displayPlaces.length} cameras nearby
              </div>
            )}
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="px-5 pb-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {filterConfig.map((filter) => (
              <button
                key={filter.id}
                onClick={() => setNearbyFilter(filter.id)}
                className={`flex-1 min-w-[80px] h-11 rounded-2xl flex items-center justify-center gap-1.5 text-xs font-semibold transition active:scale-95 ${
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

        {/* Delhi restriction notice */}
        <div className="px-5 pb-2">
          <div className="px-3 py-2 rounded-xl bg-[#5E5CE6]/8 border border-[#5E5CE6]/15 text-xs text-[#5E5CE6] flex items-center gap-1.5">
            <MapPinIcon className="h-3.5 w-3.5" />
            Showing places in Delhi NCR region only
          </div>
        </div>

        {/* Fallback notice */}
        {usingFallback && !loading && nearbyFilter !== "cctv" && (
          <div className="px-5 pb-2">
            <div className="px-3 py-2 rounded-xl bg-[#FF9500]/10 border border-[#FF9500]/20 text-xs text-[#FF9500] flex items-center gap-1.5">
              <MapPinIcon className="h-3.5 w-3.5" />
              Showing saved safe places (live data unavailable)
            </div>
          </div>
        )}

        {/* CCTV info notice */}
        {nearbyFilter === "cctv" && (
          <div className="px-5 pb-2">
            <div className="px-3 py-2 rounded-xl bg-[#AF52DE]/8 border border-[#AF52DE]/15 text-xs text-[#AF52DE] flex items-center gap-1.5">
              <Video className="h-3.5 w-3.5" />
              {CCTV_CAMERAS.length} CCTV cameras across Delhi (verified locations)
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
                <span className="font-semibold text-foreground">{displayPlaces.length}</span>{" "}
                {currentFilter.label.toLowerCase()} found near you
              </>
            )}
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="px-5 py-8 flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#5E5CE6]" />
            <p className="text-sm text-muted-foreground">Finding nearby {currentFilter.label.toLowerCase()}...</p>
          </div>
        )}

        {/* Places List */}
        {!loading && displayPlaces.length > 0 && (
          <div className="px-5 pb-5 space-y-2.5">
            {displayPlaces.map((place) => (
              <div key={place.id} className="bg-white rounded-2xl p-3.5 border border-border/50">
                <div className="flex items-start gap-3">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl shrink-0"
                    style={{ backgroundColor: `${place.color || "#5E5CE6"}15` }}
                  >
                    {place.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-foreground leading-tight">{place.name}</h4>
                    {place.area && (
                      <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {place.area}
                      </p>
                    )}
                    <div className="flex items-center gap-3 mt-1">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Navigation className="h-3 w-3" />
                        {formatDistance(place.distance)} away
                      </span>
                      {place.type === "cctv" && place.subtype && (
                        <span className="text-xs font-medium text-[#AF52DE]">
                          {CCTV_TYPE_INFO[place.subtype as CctvCamera["type"]]?.label || place.subtype}
                        </span>
                      )}
                      {place.type !== "cctv" && (
                        <span className="flex items-center gap-1 text-xs font-medium text-[#34C759]">
                          <Clock className="h-3 w-3" />
                          Open 24/7
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  {place.type !== "cctv" && (
                    <a
                      href="tel:112"
                      className="flex-1 h-9 rounded-xl bg-muted/60 text-foreground text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-muted transition"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call
                    </a>
                  )}
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex-1 h-9 rounded-xl text-white text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition ${
                      place.type === "cctv" ? "w-full" : ""
                    }`}
                    style={{ backgroundColor: place.color || "#5E5CE6" }}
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
        {!loading && displayPlaces.length === 0 && (
          <div className="px-5 py-12 flex flex-col items-center gap-3">
            <MapPin className="h-12 w-12 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">No {currentFilter.label.toLowerCase()} found nearby</p>
          </div>
        )}
      </div>
    </div>
  );
}
