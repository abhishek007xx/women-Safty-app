import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Linking,
} from "react-native";
import { MapPin, Phone, Navigation, Video } from "lucide-react-native";
import { useAppStore } from "@/store/app-store";
import { ScreenHeader } from "@/components/ScreenHeader";
import { MapView, type MapMarker } from "@/components/MapView";
import { getCurrentPosition } from "@/lib/location";
import { formatDistance, haversineDistance } from "@/lib/geo";
import {
  SAFE_PLACES,
  PLACE_ICONS,
  PLACE_COLORS,
  type SafePlaceData,
} from "@/lib/safety-data";
import { CCTV_CAMERAS, CCTV_TYPE_INFO, type CctvCamera } from "@/lib/cctv-data";

// SafeHer color scheme
// Primary: #5E5CE6 | Red: #FF3B30 | Green: #34C759 | Purple: #AF52DE | Orange: #FF9500

type FilterType = "police" | "hospital" | "metro" | "cctv";

interface NearbyPlace {
  id: number | string;
  name: string;
  type: string;
  lat: number;
  lng: number;
  distance: number;
  icon: string;
  color: string;
  area?: string;
  subtype?: string;
}

const filterConfig: { id: FilterType; label: string; emoji: string; color: string }[] = [
  { id: "police", label: "Police", emoji: "🚔", color: "#5E5CE6" },
  { id: "hospital", label: "Hospitals", emoji: "🏥", color: "#FF3B30" },
  { id: "metro", label: "Metro", emoji: "🚇", color: "#FF9500" },
  { id: "cctv", label: "CCTV", emoji: "📹", color: "#AF52DE" },
];

// Multiple Overpass servers for resilience — the task explicitly asks
// to try multiple servers in case one is down.
const OVERPASS_SERVERS = [
  "https://overpass.openstreetmap.fr/api/interpreter",
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

// Build the Overpass QL query for a given filter type and lat/lng.
function buildOverpassQuery(type: FilterType, lat: number, lng: number, radius = 5000): string {
  const around = `around:${radius},${lat},${lng}`;
  let selector: string;
  switch (type) {
    case "police":
      selector = `node["amenity"="police"](${around});`;
      break;
    case "hospital":
      selector = `(
        node["amenity"="hospital"](${around});
        node["amenity"="clinic"](${around});
        way["amenity"="hospital"](${around});
      )`;
      break;
    case "metro":
      selector = `(
        node["railway"="station"](${around});
        node["station"="subway"](${around});
      )`;
      break;
    default:
      selector = `node["amenity"="police"](${around});`;
  }
  return `[out:json][timeout:15];${selector};out center 30;`;
}

// Try multiple Overpass servers in order. Returns parsed elements or null.
async function fetchOverpass(
  type: FilterType,
  lat: number,
  lng: number
): Promise<NearbyPlace[] | null> {
  const query = buildOverpassQuery(type, lat, lng);
  for (const server of OVERPASS_SERVERS) {
    try {
      const resp = await fetch(server, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `data=${encodeURIComponent(query)}`,
      });
      if (!resp.ok) continue;
      const json = (await resp.json()) as { elements?: Array<{ id: number; lat: number; lon: number; tags?: Record<string, string> }> };
      if (!json.elements) continue;
      const icon = PLACE_ICONS[type as SafePlaceData["type"]];
      const color = PLACE_COLORS[type as SafePlaceData["type"]];
      const places: NearbyPlace[] = json.elements
        .filter((e) => typeof e.lat === "number" && typeof e.lon === "number")
        .map((e) => ({
          id: e.id,
          name: e.tags?.name || e.tags?.operator || `${type} place`,
          type,
          lat: e.lat,
          lng: e.lon,
          distance: haversineDistance(lat, lng, e.lat, e.lon),
          icon,
          color,
          area: e.tags?.["addr:suburb"] || e.tags?.["addr:city"] || undefined,
        }))
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 30);
      if (places.length > 0) return places;
    } catch {
      // Try next server
    }
  }
  return null;
}

export function NearbyScreen() {
  // The store's nearbyFilter type uses "help" but the web app casts to "metro".
  // We follow the same convention here.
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

  const loadFallbackPlaces = () => {
    if (!userLocation) return;
    const typeMap: Record<string, "police" | "hospital" | "metro"> = {
      police: "police",
      hospital: "hospital",
      metro: "metro",
    };
    const targetType = typeMap[nearbyFilter as string];
    if (!targetType) return;

    const fallbackPlaces: NearbyPlace[] = SAFE_PLACES.filter((p) => p.type === targetType)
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

  const fetchPlaces = async () => {
    if (!userLocation) return;
    setLoading(true);
    setUsingFallback(false);

    const remotePlaces = await fetchOverpass(
      nearbyFilter as FilterType,
      userLocation.lat,
      userLocation.lng
    );

    if (remotePlaces && remotePlaces.length > 0) {
      setPlaces(remotePlaces);
      setUsingFallback(false);
    } else {
      loadFallbackPlaces();
    }
    setLoading(false);
  };

  // Fetch places when location or filter changes (skip CCTV)
  useEffect(() => {
    if (!userLocation) return;
    if (nearbyFilter === "cctv") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPlaces();
  }, [userLocation, nearbyFilter]);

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
      .filter((c) => c.distance < 10000)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 30);
  };

  const displayPlaces: NearbyPlace[] =
    nearbyFilter === "cctv"
      ? getCctvPlaces()
      : places.filter((p) => p.type === nearbyFilter);
  const currentFilter = filterConfig.find((f) => f.id === nearbyFilter)!;

  // Map markers
  const mapMarkers: MapMarker[] = [
    ...(userLocation
      ? [{ lat: userLocation.lat, lng: userLocation.lng, color: "#5E5CE6" }]
      : []),
    ...displayPlaces.map((p) => ({
      lat: p.lat,
      lng: p.lng,
      color: p.color,
      popup: `${p.icon} ${p.name}${p.area ? `\n${p.area}` : ""}\n${formatDistance(
        p.distance
      )} away`,
    })),
  ];

  return (
    <View style={styles.container}>
      <ScreenHeader title="Nearby Safe Places" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Map */}
        <View style={styles.mapWrap}>
          {userLocation ? (
            <View style={styles.mapInner}>
              <MapView
                center={userLocation}
                zoom={13}
                markers={mapMarkers}
                fitBounds={displayPlaces.length > 0}
              />
            </View>
          ) : (
            <View style={styles.mapLoading}>
              <ActivityIndicator size="large" color="#5E5CE6" />
            </View>
          )}

          {/* CCTV count badge */}
          {nearbyFilter === "cctv" && displayPlaces.length > 0 && (
            <View style={styles.cctvBadge}>
              <Video color="#FFFFFF" size={14} strokeWidth={2.5} />
              <Text style={styles.cctvBadgeText}>
                {displayPlaces.length} cameras nearby
              </Text>
            </View>
          )}
        </View>

        {/* Filter Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterTabsContent}
        >
          {filterConfig.map((filter) => {
            const active = nearbyFilter === filter.id;
            return (
              <TouchableOpacity
                key={filter.id}
                onPress={() => setNearbyFilter(filter.id)}
                style={[
                  styles.filterTab,
                  active
                    ? { backgroundColor: filter.color, borderColor: filter.color }
                    : styles.filterTabInactive,
                ]}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel={`Filter by ${filter.label}`}
                accessibilityState={{ selected: active }}
              >
                <Text style={styles.filterTabEmoji}>{filter.emoji}</Text>
                <Text
                  style={[
                    styles.filterTabText,
                    active ? styles.filterTabTextActive : styles.filterTabTextInactive,
                  ]}
                >
                  {filter.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Delhi restriction notice */}
        <View style={styles.noticeRow}>
          <View style={[styles.notice, styles.noticePrimary]}>
            <MapPin color="#5E5CE6" size={14} strokeWidth={2.5} />
            <Text style={styles.noticePrimaryText}>
              Showing places in Delhi NCR region only
            </Text>
          </View>
        </View>

        {/* Fallback notice */}
        {usingFallback && !loading && nearbyFilter !== "cctv" && (
          <View style={styles.noticeRow}>
            <View style={[styles.notice, styles.noticeOrange]}>
              <MapPin color="#FF9500" size={14} strokeWidth={2.5} />
              <Text style={styles.noticeOrangeText}>
                Showing saved safe places (live data unavailable)
              </Text>
            </View>
          </View>
        )}

        {/* CCTV info notice */}
        {nearbyFilter === "cctv" && (
          <View style={styles.noticeRow}>
            <View style={[styles.notice, styles.noticePurple]}>
              <Video color="#AF52DE" size={14} strokeWidth={2.5} />
              <Text style={styles.noticePurpleText}>
                {CCTV_CAMERAS.length} CCTV cameras across Delhi (verified locations)
              </Text>
            </View>
          </View>
        )}

        {/* Results Count */}
        <View style={styles.countRow}>
          {loading ? (
            <Text style={styles.countText}>Searching nearby...</Text>
          ) : (
            <Text style={styles.countText}>
              <Text style={styles.countTextBold}>{displayPlaces.length}</Text>{" "}
              {currentFilter.label.toLowerCase()} found near you
            </Text>
          )}
        </View>

        {/* Loading State */}
        {loading && (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color="#5E5CE6" />
            <Text style={styles.loadingText}>
              Finding nearby {currentFilter.label.toLowerCase()}...
            </Text>
          </View>
        )}

        {/* Places List */}
        {!loading && displayPlaces.length > 0 && (
          <View style={styles.list}>
            {displayPlaces.map((place) => (
              <PlaceCard key={`${place.id}`} place={place} />
            ))}
          </View>
        )}

        {/* Empty State */}
        {!loading && displayPlaces.length === 0 && (
          <View style={styles.emptyState}>
            <MapPin color="#BDBDBD" size={48} strokeWidth={1.5} />
            <Text style={styles.emptyText}>
              No {currentFilter.label.toLowerCase()} found nearby
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

/* ---------------- Place Card ---------------- */

function PlaceCard({ place }: { place: NearbyPlace }) {
  const handleCall = () => {
    Linking.openURL("tel:112").catch(() => {});
  };
  const handleDirections = () => {
    Linking.openURL(
      `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`
    ).catch(() => {});
  };

  const isCctv = place.type === "cctv";
  const subtypeLabel =
    isCctv && place.subtype
      ? CCTV_TYPE_INFO[place.subtype as CctvCamera["type"]]?.label || place.subtype
      : null;

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View
          style={[
            styles.cardIcon,
            { backgroundColor: `${place.color || "#5E5CE6"}15` },
          ]}
        >
          <Text style={styles.cardIconText}>{place.icon}</Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardName} numberOfLines={2}>
            {place.name}
          </Text>
          {place.area ? (
            <View style={styles.cardAreaRow}>
              <MapPin color="#71717A" size={12} strokeWidth={2} />
              <Text style={styles.cardArea} numberOfLines={1}>
                {place.area}
              </Text>
            </View>
          ) : null}
          <View style={styles.cardMetaRow}>
            <View style={styles.cardMetaItem}>
              <Navigation color="#71717A" size={12} strokeWidth={2} />
              <Text style={styles.cardMetaText}>
                {formatDistance(place.distance)} away
              </Text>
            </View>
            {isCctv && subtypeLabel ? (
              <Text style={styles.cardCctvType}>{subtypeLabel}</Text>
            ) : (
              <View style={styles.cardMetaItem}>
                <Text style={styles.cardOpenText}>Open 24/7</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      <View style={styles.cardActions}>
        {!isCctv && (
          <TouchableOpacity
            onPress={handleCall}
            style={styles.callBtn}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Call"
          >
            <Phone color="#1A1A2E" size={14} strokeWidth={2.5} />
            <Text style={styles.callBtnText}>Call</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={handleDirections}
          style={[
            styles.dirBtn,
            { backgroundColor: place.color || "#5E5CE6" },
            isCctv && styles.dirBtnFull,
          ]}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Get directions"
        >
          <Navigation color="#FFFFFF" size={14} strokeWidth={2.5} />
          <Text style={styles.dirBtnText}>Directions</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* ---------------- Styles ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F4F5",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },

  /* Map */
  mapWrap: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
  },
  mapInner: {
    height: 176,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#E8F0FA",
  },
  mapLoading: {
    height: 176,
    borderRadius: 24,
    backgroundColor: "#E8F0FA",
    alignItems: "center",
    justifyContent: "center",
  },
  cctvBadge: {
    position: "absolute",
    top: 24,
    left: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: "#AF52DE",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  cctvBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  /* Filter tabs */
  filterTabsContent: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 8,
  },
  filterTab: {
    minWidth: 80,
    height: 44,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
    marginRight: 8,
  },
  filterTabInactive: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E4E4E7",
  },
  filterTabEmoji: {
    fontSize: 14,
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: "600",
  },
  filterTabTextActive: {
    color: "#FFFFFF",
  },
  filterTabTextInactive: {
    color: "#1A1A2E",
  },

  /* Notices */
  noticeRow: {
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  notice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  noticePrimary: {
    backgroundColor: "rgba(94, 92, 230, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(94, 92, 230, 0.15)",
  },
  noticePrimaryText: {
    fontSize: 12,
    color: "#5E5CE6",
    flexShrink: 1,
  },
  noticeOrange: {
    backgroundColor: "rgba(255, 149, 0, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(255, 149, 0, 0.20)",
  },
  noticeOrangeText: {
    fontSize: 12,
    color: "#FF9500",
    flexShrink: 1,
  },
  noticePurple: {
    backgroundColor: "rgba(175, 82, 222, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(175, 82, 222, 0.15)",
  },
  noticePurpleText: {
    fontSize: 12,
    color: "#AF52DE",
    flexShrink: 1,
  },

  /* Results count */
  countRow: {
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  countText: {
    fontSize: 12,
    color: "#71717A",
  },
  countTextBold: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1A1A2E",
  },

  /* Loading */
  loadingWrap: {
    paddingHorizontal: 20,
    paddingVertical: 32,
    alignItems: "center",
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: "#71717A",
  },

  /* List */
  list: {
    paddingHorizontal: 20,
    gap: 10,
  },

  /* Card */
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.06)",
  },
  cardHeader: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  cardIconText: {
    fontSize: 20,
  },
  cardInfo: {
    flex: 1,
    minWidth: 0,
  },
  cardName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A2E",
    lineHeight: 18,
  },
  cardAreaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  cardArea: {
    fontSize: 12,
    color: "#71717A",
    flexShrink: 1,
  },
  cardMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 4,
    flexWrap: "wrap",
  },
  cardMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  cardMetaText: {
    fontSize: 12,
    color: "#71717A",
  },
  cardCctvType: {
    fontSize: 12,
    fontWeight: "500",
    color: "#AF52DE",
  },
  cardOpenText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#34C759",
  },
  cardActions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  callBtn: {
    flex: 1,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#F4F4F5",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  callBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1A1A2E",
  },
  dirBtn: {
    flex: 1,
    height: 36,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  dirBtnFull: {
    flex: 1,
  },
  dirBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  /* Empty state */
  emptyState: {
    paddingHorizontal: 20,
    paddingVertical: 48,
    alignItems: "center",
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    color: "#71717A",
  },
});
