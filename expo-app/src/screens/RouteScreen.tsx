import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Keyboard,
} from "react-native";
import {
  MapPin,
  Navigation,
  Footprints,
  Car,
  Bus,
  Shield,
  Leaf,
  AlertTriangle,
  Search,
  X,
} from "lucide-react-native";
import { useAppStore } from "@/store/app-store";
import { ScreenHeader } from "@/components/ScreenHeader";
import { MapView, type RouteData, type MapMarker } from "@/components/MapView";
import { getCurrentPosition } from "@/lib/location";
import {
  calculateRouteSafety,
  getSafetyColor,
  getSafetyLabel,
  formatDistance,
  formatDuration,
} from "@/lib/geo";
import { RISK_ZONES } from "@/lib/safety-data";

// SafeHer color scheme
// Primary: #5E5CE6 | Red: #FF3B30 | Green: #34C759 | Purple: #AF52DE | Orange: #FF9500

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

type TransportMode = "walking" | "driving" | "transit";

// Map transport mode to OSRM routing profile.
// OSRM doesn't have a "transit" profile, so we fall back to "driving"
// for transit (the user can still see a reasonable route shape).
function osrmProfile(mode: TransportMode): string {
  switch (mode) {
    case "walking":
      return "foot";
    case "driving":
      return "car";
    case "transit":
      return "driving";
  }
}

const NOMINATIM_URL =
  "https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=in";
const OSRM_URL = "https://router.project-osrm.org/route/v1";

export function RouteScreen() {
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
    { id: "walking" as TransportMode, icon: Footprints, label: "Walk" },
    { id: "driving" as TransportMode, icon: Car, label: "Cab" },
    { id: "transit" as TransportMode, icon: Bus, label: "Transit" },
  ];

  // Get user location on mount
  useEffect(() => {
    if (!userLocation) {
      getCurrentPosition().then((pos) => {
        if (pos) {
          setUserLocation({
            lng: pos.coords.longitude,
            lat: pos.coords.latitude,
          });
        } else {
          setUserLocation({ lng: 77.219, lat: 28.6328 });
        }
      });
    }
  }, [userLocation, setUserLocation]);

  // Debounced geocode search via Nominatim
  useEffect(() => {
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    if (!searchQuery.trim() || searchQuery.length < 3) {
      setSearchResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const url = `${NOMINATIM_URL}&q=${encodeURIComponent(searchQuery)}`;
        const resp = await fetch(url, {
          headers: {
            // Nominatim requires a User-Agent. RN/okhttp allows setting it.
            "User-Agent": "SafeHer-Expo-App/1.0 (safeher.app@example.com)",
            "Accept-Language": "en",
          },
        });
        const data: Array<{
          place_id: number;
          display_name: string;
          lat: string;
          lon: string;
          type: string;
        }> = await resp.json();
        const results: GeocodeResult[] = data.map((d) => {
          const parts = d.display_name.split(",");
          return {
            id: String(d.place_id),
            name: parts[0]?.trim() || d.display_name,
            fullName: d.display_name,
            lng: parseFloat(d.lon),
            lat: parseFloat(d.lat),
            type: d.type,
          };
        });
        setSearchResults(results);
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

  // Fetch routes via OSRM when destination is selected.
  // Re-fetch when transport mode changes (if a destination is selected).
  useEffect(() => {
    if (selectedDest && userLocation) {
      findRoutes(selectedDest);
    }
  }, [transportMode]);

  const findRoutes = async (dest: GeocodeResult) => {
    if (!userLocation) {
      setError("Unable to get your location. Please enable location services.");
      return;
    }
    setLoadingRoutes(true);
    setError("");
    setRoutes([]);

    try {
      const profile = osrmProfile(transportMode);
      const url =
        `${OSRM_URL}/${profile}/` +
        `${userLocation.lng},${userLocation.lat};${dest.lng},${dest.lat}` +
        `?alternatives=true&geometries=geojson&overview=full`;

      const resp = await fetch(url);
      const data: {
        code: string;
        routes: Array<{
          geometry: { coordinates: [number, number][] };
          distance: number;
          duration: number;
        }>;
      } = await resp.json();

      if (!data.routes || data.routes.length === 0) {
        setError("No routes found. Try a different destination.");
        setLoadingRoutes(false);
        return;
      }

      const labels = ["Safest Route", "Fastest Route", "Alternative Route"];
      const badges = ["Recommended", "Faster", "Scenic"];

      const routeOptions: RouteOption[] = data.routes
        .slice(0, 3)
        .map((r, i) => {
          const score = calculateRouteSafety(r.geometry.coordinates, RISK_ZONES);
          const color = getSafetyColor(score);
          return {
            id: `route-${i}`,
            coordinates: r.geometry.coordinates,
            color,
            score,
            distance: r.distance,
            duration: r.duration,
            selected: i === 0,
            name: labels[i] || `Route ${i + 1}`,
            badge: badges[i] || "Option",
          };
        });

      // Sort by safety score (safest first)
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
    setRoutes([]);
    setError("");
    Keyboard.dismiss();
    findRoutes(result);
  };

  const selectRoute = (index: number) => {
    setSelectedRoute(index);
    setRoutes((prev) => prev.map((r, i) => ({ ...r, selected: i === index })));
  };

  const clearSearch = () => {
    setSearchQuery("");
    setSelectedDest(null);
    setRoutes([]);
    setSearchResults([]);
    setShowResults(false);
    setError("");
  };

  const mapRoutes: RouteData[] = routes.map((r) => ({
    id: r.id,
    coordinates: r.coordinates,
    color: r.color,
    selected: r.selected,
  }));

  const mapMarkers: MapMarker[] = [];
  if (userLocation) {
    mapMarkers.push({ lng: userLocation.lng, lat: userLocation.lat, color: "#5E5CE6" });
  }
  if (selectedDest) {
    mapMarkers.push({ lng: selectedDest.lng, lat: selectedDest.lat, color: "#FF3B30" });
  }

  const handleStartTrip = () => {
    if (routes[selectedRoute]) {
      startActiveTrip(
        routes[selectedRoute].coordinates,
        selectedDest?.name || "Destination"
      );
    }
  };

  return (
    <View style={styles.root}>
      <ScreenHeader title="Safe Route" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Map */}
        <View style={styles.mapWrap}>
          <View style={styles.mapContainer}>
            {userLocation ? (
              <MapView
                center={userLocation}
                zoom={13}
                routes={mapRoutes}
                markers={mapMarkers}
                fitBounds={!!selectedDest}
                userLocation={userLocation}
              />
            ) : (
              <View style={styles.mapLoading}>
                <ActivityIndicator size="large" color="#5E5CE6" />
              </View>
            )}

            {/* From/To overlay */}
            {selectedDest && userLocation && (
              <View style={styles.fromToOverlay}>
                <View style={styles.fromToIconCol}>
                  <View style={styles.fromDot} />
                  <View style={styles.fromToLine} />
                  <MapPin color="#FF3B30" size={16} fill="#FF3B30" />
                </View>
                <View style={styles.fromToTextCol}>
                  <View>
                    <Text style={styles.fromToLabel}>FROM</Text>
                    <Text style={styles.fromToValue} numberOfLines={1}>
                      Your Current Location
                    </Text>
                  </View>
                  <View style={{ height: 8 }} />
                  <View>
                    <Text style={styles.fromToLabel}>TO</Text>
                    <Text style={styles.fromToValue} numberOfLines={1}>
                      {selectedDest.name}
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Destination Search */}
        <View style={styles.searchSection}>
          <Text style={styles.searchLabel}>WHERE ARE YOU GOING?</Text>
          <View style={styles.searchInputWrap}>
            <Search
              color="#71717A"
              size={18}
              style={styles.searchInputIcon}
            />
            <TextInput
              value={searchQuery}
              onChangeText={(text) => {
                setSearchQuery(text);
                setSelectedDest(null);
                setRoutes([]);
                setError("");
              }}
              onFocus={() => {
                if (searchResults.length > 0) setShowResults(true);
              }}
              placeholder="Search for a place, address..."
              placeholderTextColor="rgba(113,113,122,0.6)"
              style={styles.searchInput}
              returnKeyType="search"
            />
            {searching && (
              <ActivityIndicator
                size="small"
                color="#5E5CE6"
                style={styles.searchInputSpinner}
              />
            )}
            {!searching && searchQuery.length > 0 && (
              <TouchableOpacity
                onPress={clearSearch}
                style={styles.searchClearBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
              >
                <X color="#71717A" size={16} />
              </TouchableOpacity>
            )}
          </View>

          {/* Search Results Dropdown */}
          {showResults && searchResults.length > 0 && (
            <View style={styles.resultsDropdown}>
              <ScrollView
                nestedScrollEnabled
                keyboardShouldPersistTaps="handled"
                style={styles.resultsScroll}
              >
                {searchResults.map((result) => (
                  <TouchableOpacity
                    key={result.id}
                    onPress={() => selectDestResult(result)}
                    style={styles.resultItem}
                    activeOpacity={0.6}
                    accessibilityRole="button"
                    accessibilityLabel={`Select ${result.name}`}
                  >
                    <MapPin color="#5E5CE6" size={16} />
                    <View style={styles.resultText}>
                      <Text style={styles.resultName} numberOfLines={1}>
                        {result.name}
                      </Text>
                      <Text style={styles.resultFull} numberOfLines={1}>
                        {result.fullName}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>

        {/* Transport Modes */}
        <View style={styles.modesWrap}>
          {modes.map((mode) => {
            const Icon = mode.icon;
            const active = transportMode === mode.id;
            return (
              <TouchableOpacity
                key={mode.id}
                onPress={() => setTransportMode(mode.id)}
                style={[
                  styles.modeBtn,
                  active ? styles.modeBtnActive : styles.modeBtnInactive,
                ]}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={mode.label}
              >
                <Icon color={active ? "#FFFFFF" : "#1A1A2E"} size={16} />
                <Text
                  style={[
                    styles.modeLabel,
                    { color: active ? "#FFFFFF" : "#1A1A2E" },
                  ]}
                >
                  {mode.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Error */}
        {error.length > 0 && (
          <View style={styles.sectionPad}>
            <View style={styles.errorBox}>
              <AlertTriangle color="#FF3B30" size={16} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          </View>
        )}

        {/* Loading routes */}
        {loadingRoutes && (
          <View style={styles.loadingRoutes}>
            <ActivityIndicator size="small" color="#5E5CE6" />
            <Text style={styles.loadingText}>Calculating safe routes...</Text>
          </View>
        )}

        {/* Route Options */}
        {routes.length > 0 && !loadingRoutes && (
          <View style={styles.sectionPad}>
            <Text style={styles.routeOptionsTitle}>
              Route Options ({routes.length})
            </Text>
            <View style={styles.routeOptionsList}>
              {routes.map((route, idx) => {
                const isSelected = selectedRoute === idx;
                return (
                  <TouchableOpacity
                    key={route.id}
                    onPress={() => selectRoute(idx)}
                    style={[
                      styles.routeCard,
                      isSelected ? styles.routeCardSelected : styles.routeCardUnselected,
                    ]}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={`${route.name}, safety score ${route.score}`}
                  >
                    <View style={styles.routeCardTop}>
                      <View style={styles.routeCardLeft}>
                        <View
                          style={[
                            styles.routeShieldWrap,
                            { backgroundColor: `${route.color}1A` },
                          ]}
                        >
                          <Shield color={route.color} size={16} fill={route.color} />
                        </View>
                        <View style={styles.routeMeta}>
                          <View style={styles.routeNameRow}>
                            <Text style={styles.routeName}>{route.name}</Text>
                            <View
                              style={[
                                styles.routeBadge,
                                { backgroundColor: route.color },
                              ]}
                            >
                              <Text style={styles.routeBadgeText}>
                                {route.badge}
                              </Text>
                            </View>
                          </View>
                          <Text style={styles.routeSub}>
                            {getSafetyLabel(route.score)} ·{" "}
                            {route.score >= 80
                              ? "Well-lit streets"
                              : route.score >= 60
                              ? "Some low-light areas"
                              : "High risk areas"}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.routeCardRight}>
                        <Text style={styles.routeDuration}>
                          {formatDuration(route.duration)}
                        </Text>
                        <Text style={styles.routeDistance}>
                          {formatDistance(route.distance)}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.routeCardFooter}>
                      <View style={styles.routeScoreRow}>
                        <Text style={[styles.routeScore, { color: route.color }]}>
                          {route.score}
                        </Text>
                        <Text style={styles.routeScoreMax}>/100 safety</Text>
                      </View>
                      {route.score >= 80 && (
                        <View style={styles.routeTagRow}>
                          <Leaf color="#34C759" size={12} />
                          <Text style={[styles.routeTagText, { color: "#34C759" }]}>
                            Well-lit
                          </Text>
                        </View>
                      )}
                      {route.score < 60 && (
                        <View style={styles.routeTagRow}>
                          <AlertTriangle color="#FF9500" size={12} />
                          <Text style={[styles.routeTagText, { color: "#FF9500" }]}>
                            Caution
                          </Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* Trip Info */}
        {routes.length > 0 && !loadingRoutes && (
          <View style={styles.sectionPad}>
            <View style={styles.tripInfoBox}>
              <Shield color="#5E5CE6" size={20} />
              <View style={styles.tripInfoText}>
                <Text style={styles.tripInfoTitle}>Live Safety Monitoring</Text>
                <Text style={styles.tripInfoDesc}>
                  Once you start, we'll track your GPS, monitor route deviations,
                  and alert your contacts if anything seems wrong.
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Bottom spacer so the fixed button doesn't cover content */}
        <View style={{ height: 16 }} />
      </ScrollView>

      {/* Start Navigation Button (fixed at bottom) */}
      <View style={styles.startBtnWrap}>
        <TouchableOpacity
          onPress={handleStartTrip}
          disabled={routes.length === 0 || loadingRoutes}
          style={[
            styles.startBtn,
            (routes.length === 0 || loadingRoutes) && styles.startBtnDisabled,
          ]}
          activeOpacity={0.95}
          accessibilityRole="button"
          accessibilityLabel={
            routes.length > 0 ? "Start Safe Trip" : "Search destination first"
          }
        >
          <Navigation color="#FFFFFF" size={20} />
          <Text style={styles.startBtnText}>
            {routes.length > 0 ? "Start Safe Trip" : "Search Destination First"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F4F4F5",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 8,
  },

  // Map
  mapWrap: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  mapContainer: {
    height: 224,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#E8F0FA",
    position: "relative",
  },
  mapLoading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  fromToOverlay: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 12,
    flexDirection: "row",
    gap: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.92)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  fromToIconCol: {
    alignItems: "center",
    paddingTop: 4,
  },
  fromDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#5E5CE6",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  fromToLine: {
    width: 2,
    height: 20,
    backgroundColor: "rgba(0,0,0,0.1)",
    marginVertical: 2,
  },
  fromToTextCol: {
    flex: 1,
  },
  fromToLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#71717A",
    letterSpacing: 0.5,
  },
  fromToValue: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1A1A2E",
    marginTop: 1,
  },

  // Search section
  searchSection: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    position: "relative",
    zIndex: 30,
  },
  searchLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#71717A",
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  searchInputWrap: {
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
    height: 44,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    paddingHorizontal: 14,
  },
  searchInputIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#1A1A2E",
    padding: 0,
  },
  searchInputSpinner: {
    marginLeft: 8,
  },
  searchClearBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },

  // Results dropdown
  resultsDropdown: {
    marginTop: 4,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
    maxHeight: 256,
    overflow: "hidden",
  },
  resultsScroll: {
    maxHeight: 256,
  },
  resultItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.04)",
  },
  resultText: {
    flex: 1,
  },
  resultName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A2E",
  },
  resultFull: {
    fontSize: 12,
    color: "#71717A",
    marginTop: 1,
  },

  // Transport modes
  modesWrap: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  modeBtn: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  modeBtnInactive: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
  },
  modeBtnActive: {
    backgroundColor: "#5E5CE6",
    shadowColor: "#5E5CE6",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  modeLabel: {
    fontSize: 14,
    fontWeight: "600",
  },

  // Generic section padding
  sectionPad: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },

  // Error
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: "rgba(255,59,48,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,59,48,0.2)",
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    color: "#FF3B30",
  },

  // Loading
  loadingRoutes: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 32,
  },
  loadingText: {
    fontSize: 14,
    color: "#71717A",
  },

  // Route options
  routeOptionsTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1A1A2E",
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  routeOptionsList: {
    gap: 10,
  },
  routeCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
  },
  routeCardUnselected: {
    borderColor: "rgba(0,0,0,0.06)",
    backgroundColor: "#FFFFFF",
  },
  routeCardSelected: {
    borderColor: "#5E5CE6",
    backgroundColor: "#FFFFFF",
    shadowColor: "#5E5CE6",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  routeCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  routeCardLeft: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    flex: 1,
  },
  routeShieldWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  routeMeta: {
    flex: 1,
  },
  routeNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  routeName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1A1A2E",
  },
  routeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  routeBadgeText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  routeSub: {
    fontSize: 12,
    color: "#71717A",
    marginTop: 2,
  },
  routeCardRight: {
    alignItems: "flex-end",
    marginLeft: 8,
  },
  routeDuration: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1A1A2E",
  },
  routeDistance: {
    fontSize: 12,
    color: "#71717A",
    marginTop: 1,
  },
  routeCardFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.06)",
  },
  routeScoreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  routeScore: {
    fontSize: 12,
    fontWeight: "700",
  },
  routeScoreMax: {
    fontSize: 10,
    color: "#71717A",
  },
  routeTagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginLeft: "auto",
  },
  routeTagText: {
    fontSize: 10,
    fontWeight: "600",
  },

  // Trip info
  tripInfoBox: {
    flexDirection: "row",
    gap: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "rgba(94,92,230,0.08)",
    borderWidth: 1,
    borderColor: "rgba(94,92,230,0.15)",
  },
  tripInfoText: {
    flex: 1,
  },
  tripInfoTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A2E",
  },
  tripInfoDesc: {
    fontSize: 12,
    color: "#71717A",
    marginTop: 2,
    lineHeight: 16,
  },

  // Start button (bottom)
  startBtnWrap: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.06)",
  },
  startBtn: {
    height: 48,
    borderRadius: 16,
    backgroundColor: "#5E5CE6",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#5E5CE6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  startBtnDisabled: {
    backgroundColor: "#5E5CE6",
    opacity: 0.5,
    shadowOpacity: 0,
    elevation: 0,
  },
  startBtnText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
