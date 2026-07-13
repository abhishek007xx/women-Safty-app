import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Platform,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import {
  Navigation,
  Clock,
  Gauge,
  Route as RouteIcon,
  MapPin,
  AlertTriangle,
  Shield,
  Phone,
  ChevronDown,
  ChevronUp,
} from "lucide-react-native";
import { useAppStore } from "@/store/app-store";
import { MapView, type RouteData, type MapMarker } from "@/components/MapView";
import { watchPosition } from "@/lib/location";
import type { LocationSubscription } from "expo-location";
import { haversineDistance, getMinDistanceToRoute, formatDistance } from "@/lib/geo";

// SafeHer color scheme
// Primary: #5E5CE6 | Red: #FF3B30 | Green: #34C759 | Purple: #AF52DE | Orange: #FF9500

interface LocationHistoryEntry {
  lng: number;
  lat: number;
  speed: number;
  timestamp: number;
}

export function ActiveTripScreen() {
  const tripRoute = useAppStore((s) => s.tripRoute);
  const tripStartTime = useAppStore((s) => s.tripStartTime);
  const tripDistance = useAppStore((s) => s.tripDistance);
  const tripSpeed = useAppStore((s) => s.tripSpeed);
  const destination = useAppStore((s) => s.destination);
  const endActiveTrip = useAppStore((s) => s.endActiveTrip);
  const updateTripStats = useAppStore((s) => s.updateTripStats);
  const triggerSOS = useAppStore((s) => s.triggerSOS);

  const [currentPos, setCurrentPos] = useState<{
    lng: number;
    lat: number;
  } | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [deviation, setDeviation] = useState(0);
  const [showInfo, setShowInfo] = useState(true);
  const [warning, setWarning] = useState("");

  const subscriptionRef = useRef<LocationSubscription | null>(null);
  const locationHistoryRef = useRef<LocationHistoryEntry[]>([]);
  const totalDistanceRef = useRef(0);

  // Start GPS tracking
  useEffect(() => {
    let cancelled = false;

    watchPosition((loc) => {
      if (cancelled) return;
      const { longitude, latitude, speed } = loc;
      const now = Date.now();
      const newSpeed = speed ? speed * 3.6 : 0; // m/s to km/h

      setCurrentPos({ lng: longitude, lat: latitude });

      // Calculate distance traveled since last fix
      if (locationHistoryRef.current.length > 0) {
        const lastLoc =
          locationHistoryRef.current[locationHistoryRef.current.length - 1];
        totalDistanceRef.current += haversineDistance(
          lastLoc.lat,
          lastLoc.lng,
          latitude,
          longitude
        );
      }

      locationHistoryRef.current.push({
        lng: longitude,
        lat: latitude,
        speed: newSpeed,
        timestamp: now,
      });

      // Update trip stats in store
      updateTripStats(newSpeed, totalDistanceRef.current);

      // Check route deviation
      if (tripRoute && tripRoute.length > 0) {
        const minDist = getMinDistanceToRoute(longitude, latitude, tripRoute);
        setDeviation(minDist);
        if (minDist > 200) {
          setWarning(
            `You've deviated ${Math.round(
              minDist
            )}m from your planned route. Consider returning to the safe route.`
          );
        } else if (warning.length > 0 && minDist <= 200) {
          setWarning("");
        }
      }

      // Check unexpected stop (speed < 1 km/h for more than 3 min)
      if (newSpeed < 1 && locationHistoryRef.current.length > 5) {
        const firstStop = locationHistoryRef.current.find(
          (entry) => entry.speed < 1
        );
        if (firstStop && now - firstStop.timestamp > 180000) {
          setWarning(
            "You've been stopped for a while. Are you okay? Tap SOS if you need help."
          );
        }
      }
    }).then((sub) => {
      if (cancelled) {
        sub?.remove();
      } else {
        subscriptionRef.current = sub;
      }
    });

    return () => {
      cancelled = true;
      if (subscriptionRef.current) {
        subscriptionRef.current.remove();
        subscriptionRef.current = null;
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

  const formatTime = (seconds: number): string => {
    const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
    const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  const mapRoutes: RouteData[] = tripRoute
    ? [{ coordinates: tripRoute, color: "#34C759", selected: true }]
    : [];

  const markers: MapMarker[] = [];
  if (currentPos) {
    markers.push({ lng: currentPos.lng, lat: currentPos.lat, color: "#5E5CE6" });
  }
  if (tripRoute && tripRoute.length > 0) {
    const dest = tripRoute[tripRoute.length - 1];
    markers.push({ lng: dest[0], lat: dest[1], color: "#FF3B30" });
  }

  const destDistance =
    currentPos && tripRoute && tripRoute.length > 0
      ? haversineDistance(
          currentPos.lat,
          currentPos.lng,
          tripRoute[tripRoute.length - 1][1],
          tripRoute[tripRoute.length - 1][0]
        )
      : 0;

  const deviationPercent = Math.max(10, 100 - deviation / 10);
  const onRoute = deviation < 200;

  const callEmergency = () => {
    Linking.openURL("tel:112");
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#0a0e1a" />

      {/* Full Screen Map */}
      <View style={styles.mapLayer}>
        {currentPos ? (
          <MapView
            center={currentPos}
            zoom={16}
            routes={mapRoutes}
            markers={markers}
            showUserLocation
            userLocation={currentPos}
          />
        ) : (
          <View style={styles.mapLoading}>
            <Navigation color="#5E5CE6" size={48} />
            <Text style={styles.mapLoadingText}>Starting GPS tracking...</Text>
          </View>
        )}
      </View>

      {/* Top Bar — Trip Active */}
      <View
        style={[styles.topBar, Platform.OS === "ios" ? { marginTop: 0 } : null]}
      >
        <View style={styles.topBarStatusPill}>
          <View style={styles.statusRow}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Trip Active</Text>
          </View>
          <View style={styles.statusDivider} />
          <View style={styles.timerRow}>
            <Clock color="#71717A" size={14} />
            <Text style={styles.timerText}>{formatTime(elapsed)}</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={triggerSOS}
          style={styles.sosBtn}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Trigger SOS"
        >
          <Text style={styles.sosBtnText}>SOS</Text>
        </TouchableOpacity>
      </View>

      {/* Warning Banner */}
      {warning.length > 0 && (
        <View style={styles.warningBanner}>
          <AlertTriangle color="#FFFFFF" size={20} />
          <Text style={styles.warningText}>{warning}</Text>
          <TouchableOpacity
            onPress={() => setWarning("")}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Dismiss warning"
          >
            <Text style={styles.warningDismiss}>✕</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Bottom Panel */}
      <View style={styles.bottomPanelWrap}>
        {/* Collapse toggle */}
        <View style={styles.collapseRow}>
          <TouchableOpacity
            onPress={() => setShowInfo(!showInfo)}
            style={styles.collapseBtn}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={showInfo ? "Hide details" : "Show details"}
          >
            {showInfo ? (
              <ChevronDown color="#1A1A2E" size={14} />
            ) : (
              <ChevronUp color="#1A1A2E" size={14} />
            )}
            <Text style={styles.collapseText}>
              {showInfo ? "Hide" : "Show"} Details
            </Text>
          </TouchableOpacity>
        </View>

        {showInfo && (
          <View style={styles.bottomPanel}>
            {/* Destination */}
            <View style={styles.destRow}>
              <View style={styles.destIconCol}>
                <View style={styles.destFromDot} />
                <View style={styles.destLine} />
                <MapPin color="#FF3B30" size={16} fill="#FF3B30" />
              </View>
              <View style={styles.destTextCol}>
                <View>
                  <Text style={styles.destLabel}>FROM</Text>
                  <Text style={styles.destValue} numberOfLines={1}>
                    Current Location
                  </Text>
                </View>
                <View style={{ height: 8 }} />
                <View>
                  <Text style={styles.destLabel}>TO</Text>
                  <Text style={styles.destValue} numberOfLines={1}>
                    {destination || "Destination"}
                  </Text>
                </View>
              </View>
              {destDistance > 0 && (
                <View style={styles.destDistanceCol}>
                  <Text style={styles.destDistanceValue}>
                    {formatDistance(destDistance)}
                  </Text>
                  <Text style={styles.destDistanceLabel}>to destination</Text>
                </View>
              )}
            </View>

            {/* Stats Grid */}
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Gauge color="#5E5CE6" size={20} />
                <Text style={styles.statValue}>{tripSpeed.toFixed(1)}</Text>
                <Text style={styles.statLabel}>km/h</Text>
              </View>
              <View style={styles.statCard}>
                <RouteIcon color="#34C759" size={20} />
                <Text style={styles.statValue}>
                  {(tripDistance / 1000).toFixed(2)}
                </Text>
                <Text style={styles.statLabel}>km traveled</Text>
              </View>
              <View style={styles.statCard}>
                <Clock color="#AF52DE" size={20} />
                <Text style={styles.statValue}>
                  {formatTime(elapsed).slice(3)}
                </Text>
                <Text style={styles.statLabel}>elapsed</Text>
              </View>
            </View>

            {/* Deviation Indicator */}
            {tripRoute && (
              <View style={styles.deviationRow}>
                <Shield color={onRoute ? "#34C759" : "#FF9500"} size={16} />
                <Text style={styles.deviationText}>
                  {onRoute
                    ? "On safe route"
                    : `${Math.round(deviation)}m off route`}
                </Text>
                <View style={styles.deviationBarBg}>
                  <View
                    style={[
                      styles.deviationBarFill,
                      {
                        width: `${deviationPercent}%`,
                        backgroundColor: onRoute ? "#34C759" : "#FF9500",
                      },
                    ]}
                  />
                </View>
              </View>
            )}

            {/* Action Buttons */}
            <View style={styles.actionRow}>
              <TouchableOpacity
                onPress={callEmergency}
                style={styles.callBtn}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel="Call emergency 112"
              >
                <Phone color="#FF3B30" size={20} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={endActiveTrip}
                style={styles.endTripBtn}
                activeOpacity={0.95}
                accessibilityRole="button"
                accessibilityLabel="End trip"
              >
                <Text style={styles.endTripBtnText}>End Trip</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#0a0e1a",
  },

  // Map layer (absolute fill)
  mapLayer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#0a0e1a",
  },
  mapLoading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1A1A2E",
  },
  mapLoadingText: {
    fontSize: 14,
    color: "#71717A",
    marginTop: 12,
  },

  // Top bar
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 56,
    paddingBottom: 8,
  },
  topBarStatusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.95)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#34C759",
  },
  statusText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#34C759",
  },
  statusDivider: {
    width: 1,
    height: 16,
    backgroundColor: "rgba(0,0,0,0.1)",
  },
  timerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  timerText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A2E",
    fontVariant: ["tabular-nums"],
  },
  sosBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FF3B30",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#FF3B30",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  sosBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  // Warning banner
  warningBanner: {
    marginHorizontal: 16,
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 16,
    backgroundColor: "#FF9500",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  warningText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
    lineHeight: 16,
  },
  warningDismiss: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    paddingHorizontal: 4,
  },

  // Bottom panel
  bottomPanelWrap: {
    marginTop: "auto",
  },
  collapseRow: {
    alignItems: "center",
    paddingBottom: 4,
  },
  collapseBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.95)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  collapseText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#1A1A2E",
  },
  bottomPanel: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 28,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 12,
  },

  // Destination row
  destRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 16,
  },
  destIconCol: {
    alignItems: "center",
    paddingTop: 4,
  },
  destFromDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#5E5CE6",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  destLine: {
    width: 2,
    height: 24,
    backgroundColor: "rgba(0,0,0,0.1)",
    marginVertical: 2,
  },
  destTextCol: {
    flex: 1,
  },
  destLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#71717A",
    letterSpacing: 0.5,
  },
  destValue: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1A1A2E",
    marginTop: 1,
  },
  destDistanceCol: {
    alignItems: "flex-end",
  },
  destDistanceValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#5E5CE6",
  },
  destDistanceLabel: {
    fontSize: 10,
    color: "#71717A",
    marginTop: 1,
  },

  // Stats grid
  statsGrid: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    padding: 12,
    borderRadius: 16,
    backgroundColor: "#F4F4F5",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1A1A2E",
    marginTop: 4,
    fontVariant: ["tabular-nums"],
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "500",
    color: "#71717A",
    marginTop: 2,
  },

  // Deviation indicator
  deviationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.03)",
    marginBottom: 16,
  },
  deviationText: {
    fontSize: 12,
    color: "#71717A",
  },
  deviationBarBg: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(0,0,0,0.08)",
    overflow: "hidden",
    marginLeft: 8,
  },
  deviationBarFill: {
    height: 6,
    borderRadius: 3,
  },

  // Action buttons
  actionRow: {
    flexDirection: "row",
    gap: 8,
  },
  callBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "rgba(255,59,48,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,59,48,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  endTripBtn: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#FF3B30",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#FF3B30",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  endTripBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
