import React, { useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle } from "react-native-svg";
import {
  Search,
  Mic,
  Share2,
  Route as RouteIcon,
  MapPin,
  Phone,
  Layers,
  AlertTriangle,
  Sparkles,
  ChevronRight,
  Zap,
  Navigation,
} from "lucide-react-native";
import { useAppStore } from "@/store/app-store";
import { MapView, type MapMarker } from "@/components/MapView";
import { getCurrentPosition } from "@/lib/location";
import { RISK_ZONES } from "@/lib/safety-data";
import { CCTV_CAMERAS } from "@/lib/cctv-data";
import { haversineDistance } from "@/lib/geo";

// SafeHer color scheme
// Primary: #5E5CE6 | Red: #FF3B30 | Green: #34C759 | Purple: #AF52DE | Orange: #FF9500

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
  const cctvEnabled =
    safetyLayers.find((l) => l.id === "cctv-coverage")?.enabled ?? false;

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
          // Fallback to Delhi center (Connaught Place)
          setUserLocation({ lng: 77.219, lat: 28.6328 });
        }
      });
    }
  }, [userLocation, setUserLocation]);

  // Calculate safety score based on nearest risk zones
  useEffect(() => {
    if (!userLocation) return;
    let maxRisk = 0;
    for (const zone of RISK_ZONES) {
      const dist = haversineDistance(
        userLocation.lat,
        userLocation.lng,
        zone.lat,
        zone.lng
      );
      if (dist < 1000 && zone.riskScore > maxRisk) {
        maxRisk = zone.riskScore;
      }
    }
    const score = Math.max(40, Math.round(100 - maxRisk * 0.5));
    setSafetyScore(score);
  }, [userLocation, setSafetyScore]);

  const quickActions = [
    {
      icon: Share2,
      label: "Share Live",
      color: "#5E5CE6",
      action: () => showScreen("live-location"),
    },
    {
      icon: RouteIcon,
      label: "Safe Route",
      color: "#34C759",
      action: () => showScreen("route"),
    },
    {
      icon: MapPin,
      label: "Nearby",
      color: "#AF52DE",
      action: () => showScreen("nearby"),
    },
    {
      icon: Phone,
      label: "Helpline",
      color: "#FF9500",
      action: () => {},
    },
  ];

  // Risk zone markers within 3km
  const riskMarkers: MapMarker[] = userLocation
    ? RISK_ZONES.filter((z) => {
        const dist = haversineDistance(
          userLocation.lat,
          userLocation.lng,
          z.lat,
          z.lng
        );
        return dist < 3000;
      }).map((z) => ({
        lng: z.lng,
        lat: z.lat,
        color:
          z.riskScore > 60 ? "#FF3B30" : z.riskScore > 40 ? "#FF9500" : "#FFCC00",
      }))
    : [];

  // CCTV markers within 3km (only if layer enabled)
  const cctvMarkers: MapMarker[] =
    cctvEnabled && userLocation
      ? CCTV_CAMERAS.filter((cam) => {
          const dist = haversineDistance(
            userLocation.lat,
            userLocation.lng,
            cam.lat,
            cam.lng
          );
          return dist < 3000;
        }).map((cam) => ({
          lng: cam.lng,
          lat: cam.lat,
          color: "#AF52DE",
          emoji: "📹",
          popup: `${cam.name} — ${cam.area}`,
        }))
      : [];

  const mapMarkers: MapMarker[] = [
    ...(userLocation
      ? [{ lng: userLocation.lng, lat: userLocation.lat, color: "#5E5CE6" }]
      : []),
    ...riskMarkers,
    ...cctvMarkers,
  ];

  // Safety score gradient + label
  const scoreColors: [string, string] =
    safetyScore >= 80
      ? ["#34C759", "#2BB24C"]
      : safetyScore >= 60
      ? ["#FF9500", "#FF7A00"]
      : ["#FF3B30", "#FF6B5C"];

  const scoreLabel =
    safetyScore >= 80
      ? "Safe Zone"
      : safetyScore >= 60
      ? "Moderate Zone"
      : "Caution Zone";

  const scoreHeading =
    safetyScore >= 80
      ? "You're in a safe area"
      : safetyScore >= 60
      ? "Stay alert in this area"
      : "Exercise caution here";

  const firstName = user?.name?.split(" ")[0] || "User";
  const avatarLetter = (user?.name?.[0] || "U").toUpperCase();

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.rootContent}
      showsVerticalScrollIndicator={false}
      alwaysBounceVertical
    >
      {/* Active Trip Banner */}
      {tripActive && (
        <View style={styles.tripBannerWrap}>
          <TouchableOpacity
            onPress={() => showScreen("active-trip")}
            activeOpacity={0.95}
            accessibilityRole="button"
            accessibilityLabel="View active trip"
          >
            <LinearGradient
              colors={["#34C759", "#2BB24C"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.tripBanner}
            >
              <View style={styles.tripBannerIcon}>
                <Navigation color="#FFFFFF" size={20} />
              </View>
              <View style={styles.tripBannerText}>
                <Text style={styles.tripBannerTitle}>Trip in Progress</Text>
                <Text style={styles.tripBannerSubtitle}>
                  Tap to view live tracking
                </Text>
              </View>
              <ChevronRight color="#FFFFFF" size={20} style={{ opacity: 0.85 }} />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}

      {/* Greeting + Avatar */}
      <View style={styles.greetingWrap}>
        <View>
          <Text style={styles.greetingLabel}>Good morning,</Text>
          <Text style={styles.greetingName}>{firstName} 👋</Text>
        </View>
        <TouchableOpacity
          onPress={() => showScreen("profile")}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Open profile"
        >
          <LinearGradient
            colors={["#5E5CE6", "#AF52DE"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatar}
          >
            <Text style={styles.avatarLetter}>{avatarLetter}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Search Bar Button */}
      <View style={styles.searchWrap}>
        <TouchableOpacity
          style={styles.searchBar}
          onPress={() => showScreen("route")}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Search destination"
        >
          <Search color="#71717A" size={20} />
          <Text style={styles.searchPlaceholder} numberOfLines={1}>
            Search destination, plan safe route...
          </Text>
          <Mic color="#5E5CE6" size={18} />
        </TouchableOpacity>
      </View>

      {/* Map */}
      <View style={styles.mapWrap}>
        <View style={styles.mapContainer}>
          {userLocation ? (
            <MapView
              center={userLocation}
              zoom={13}
              markers={mapMarkers}
              showUserLocation
              userLocation={userLocation}
            />
          ) : (
            <View style={styles.mapLoading}>
              <ActivityIndicator size="large" color="#5E5CE6" />
            </View>
          )}

          <TouchableOpacity
            style={[styles.mapOverlayBtn, styles.mapOverlayLeft]}
            onPress={() => showScreen("safety-layers")}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Open safety layers"
          >
            <Layers color="#5E5CE6" size={14} />
            <Text style={styles.mapOverlayText}>Safety Layers</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.mapOverlayBtn, styles.mapOverlayRight]}
            onPress={() => showScreen("crime-risk")}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Open risk map"
          >
            <AlertTriangle color="#FF3B30" size={14} />
            <Text style={styles.mapOverlayText}>Risk Map</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Safety Score Card */}
      <View style={styles.sectionPad}>
        <LinearGradient
          colors={scoreColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.scoreCard}
        >
          <View style={styles.scoreCardDecoCircle} />
          <View style={styles.scoreCardRow}>
            {/* Circular Progress (SVG — matches the web's circular progress ring) */}
            <View style={styles.scoreCircleWrap}>
              <Svg width={80} height={80} viewBox="0 0 80 80">
                {/* Rotate -90deg so the arc starts from 12 o'clock */}
                <Circle
                  cx={40}
                  cy={40}
                  r={34}
                  fill="none"
                  stroke="rgba(255,255,255,0.25)"
                  strokeWidth={6}
                  rotation={-90}
                  originX={40}
                  originY={40}
                />
                <Circle
                  cx={40}
                  cy={40}
                  r={34}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={6}
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 34}
                  strokeDashoffset={2 * Math.PI * 34 * (1 - safetyScore / 100)}
                  rotation={-90}
                  originX={40}
                  originY={40}
                />
              </Svg>
              <View style={styles.scoreCircleTextWrap}>
                <Text style={styles.scoreNumber}>{safetyScore}</Text>
                <Text style={styles.scoreMax}>/ 100</Text>
              </View>
            </View>
            <View style={styles.scoreInfo}>
              <View style={styles.scoreLabelRow}>
                <View style={styles.scorePulseDot} />
                <Text style={styles.scoreLabel}>{scoreLabel}</Text>
              </View>
              <Text style={styles.scoreHeading}>{scoreHeading}</Text>
              <Text style={styles.scoreCoords}>
                {userLocation
                  ? `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(
                      4
                    )}`
                  : "Locating..."}
              </Text>
            </View>
          </View>
        </LinearGradient>
      </View>

      {/* Quick Actions */}
      <View style={styles.sectionPad}>
        <View style={styles.quickGrid}>
          {quickActions.map((action, i) => {
            const Icon = action.icon;
            return (
              <TouchableOpacity
                key={`qa-${i}`}
                style={styles.quickItem}
                onPress={action.action}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={action.label}
              >
                <View
                  style={[
                    styles.quickIconWrap,
                    { backgroundColor: `${action.color}1A` },
                  ]}
                >
                  <Icon color={action.color} size={20} />
                </View>
                <Text style={styles.quickLabel}>{action.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* SOS Banner */}
      <View style={styles.sectionPad}>
        <TouchableOpacity
          onPress={triggerSOS}
          activeOpacity={0.95}
          accessibilityRole="button"
          accessibilityLabel="Trigger Emergency SOS"
        >
          <LinearGradient
            colors={["#FF3B30", "#FF6B5C"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.sosBanner}
          >
            <View style={styles.sosIconWrap}>
              <Zap color="#FFFFFF" size={24} fill="#FFFFFF" />
            </View>
            <View style={styles.sosTextWrap}>
              <Text style={styles.sosTitle}>Emergency SOS</Text>
              <Text style={styles.sosSubtitle}>
                Tap to alert contacts instantly
              </Text>
            </View>
            <ChevronRight color="#FFFFFF" size={20} style={{ opacity: 0.85 }} />
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Recent Trips */}
      {recentTrips.length > 0 && (
        <View style={styles.sectionPad}>
          <Text style={styles.sectionTitle}>Recent Trips</Text>
          <View style={styles.tripsList}>
            {recentTrips.map((trip) => (
              <View key={trip.id} style={styles.tripItem}>
                <View style={styles.tripItemIcon}>
                  <Navigation color="#34C759" size={20} />
                </View>
                <View style={styles.tripItemText}>
                  <Text style={styles.tripItemDest} numberOfLines={1}>
                    {trip.destination}
                  </Text>
                  <Text style={styles.tripItemMeta}>
                    {trip.date} · {trip.duration} · {trip.distance}
                  </Text>
                </View>
                <View style={styles.tripItemScoreWrap}>
                  <Text style={styles.tripItemScoreText}>{trip.score}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* AI Assistant CTA */}
      <View style={styles.sectionPadBottom}>
        <TouchableOpacity
          onPress={() => showScreen("assistant")}
          activeOpacity={0.95}
          accessibilityRole="button"
          accessibilityLabel="Open AI Safety Assistant"
        >
          <LinearGradient
            colors={["#5E5CE6", "#AF52DE"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.aiBanner}
          >
            <View style={styles.aiIconWrap}>
              <Sparkles color="#FFFFFF" size={20} />
            </View>
            <View style={styles.aiTextWrap}>
              <Text style={styles.aiTitle}>AI Safety Assistant</Text>
              <Text style={styles.aiSubtitle}>
                Ask me anything about your safety
              </Text>
            </View>
            <ChevronRight color="#FFFFFF" size={20} style={{ opacity: 0.85 }} />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F4F4F5",
  },
  rootContent: {
    paddingBottom: 24,
  },

  // Active trip banner
  tripBannerWrap: {
    marginHorizontal: 20,
    marginTop: 12,
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#34C759",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  tripBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    gap: 12,
  },
  tripBannerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  tripBannerText: {
    flex: 1,
  },
  tripBannerTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  tripBannerSubtitle: {
    fontSize: 12,
    color: "rgba(255,255,255,0.9)",
    marginTop: 1,
  },

  // Greeting
  greetingWrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: "#FFFFFF",
  },
  greetingLabel: {
    fontSize: 12,
    color: "#71717A",
  },
  greetingName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1A1A2E",
    marginTop: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#5E5CE6",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  avatarLetter: {
    fontSize: 17,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  // Search bar
  searchWrap: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: "#FFFFFF",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: "#F4F4F5",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    gap: 8,
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 14,
    color: "rgba(113,113,122,0.7)",
  },

  // Map
  mapWrap: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: "#FFFFFF",
  },
  mapContainer: {
    height: 208,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#E8F0FA",
    position: "relative",
  },
  mapLoading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  mapOverlayBtn: {
    position: "absolute",
    bottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.92)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  mapOverlayLeft: {
    left: 12,
  },
  mapOverlayRight: {
    right: 12,
  },
  mapOverlayText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1A1A2E",
  },

  // Section padding
  sectionPad: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  sectionPadBottom: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1A1A2E",
    marginBottom: 8,
  },

  // Safety score card
  scoreCard: {
    borderRadius: 24,
    padding: 16,
    position: "relative",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 6,
  },
  scoreCardDecoCircle: {
    position: "absolute",
    top: -56,
    right: -28,
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  scoreCardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  scoreCircleWrap: {
    width: 80,
    height: 80,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  scoreCircleTextWrap: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  scoreNumber: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
    lineHeight: 28,
  },
  scoreMax: {
    fontSize: 10,
    color: "rgba(255,255,255,0.8)",
    marginTop: -2,
  },
  scoreInfo: {
    flex: 1,
  },
  scoreLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  scorePulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FFFFFF",
  },
  scoreLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "rgba(255,255,255,0.9)",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  scoreHeading: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    lineHeight: 20,
  },
  scoreCoords: {
    fontSize: 12,
    color: "rgba(255,255,255,0.8)",
    marginTop: 2,
  },

  // Quick actions grid
  quickGrid: {
    flexDirection: "row",
    gap: 8,
  },
  quickItem: {
    flex: 1,
    alignItems: "center",
    gap: 6,
    padding: 12,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.04)",
  },
  quickIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  quickLabel: {
    fontSize: 11,
    fontWeight: "500",
    color: "#1A1A2E",
    textAlign: "center",
  },

  // SOS banner
  sosBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 24,
    gap: 12,
    shadowColor: "#FF3B30",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  sosIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  sosTextWrap: {
    flex: 1,
  },
  sosTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  sosSubtitle: {
    fontSize: 12,
    color: "rgba(255,255,255,0.9)",
    marginTop: 1,
  },

  // Recent trips
  tripsList: {
    gap: 8,
  },
  tripItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.04)",
  },
  tripItemIcon: {
    width: 40,
    height: 40,
    borderRadius: 16,
    backgroundColor: "rgba(52,199,89,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  tripItemText: {
    flex: 1,
  },
  tripItemDest: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A2E",
  },
  tripItemMeta: {
    fontSize: 12,
    color: "#71717A",
    marginTop: 1,
  },
  tripItemScoreWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(52,199,89,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  tripItemScoreText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#34C759",
  },

  // AI assistant CTA
  aiBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 24,
    gap: 12,
    shadowColor: "#5E5CE6",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  aiIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  aiTextWrap: {
    flex: 1,
  },
  aiTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  aiSubtitle: {
    fontSize: 12,
    color: "rgba(255,255,255,0.9)",
    marginTop: 1,
  },
});
