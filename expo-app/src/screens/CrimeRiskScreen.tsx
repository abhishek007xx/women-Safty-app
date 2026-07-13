import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Easing,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  AlertTriangle,
  MapPin,
  TrendingDown,
  Shield,
  Video,
} from "lucide-react-native";
import { useAppStore } from "@/store/app-store";
import { ScreenHeader } from "@/components/ScreenHeader";
import { MapView, type MapMarker } from "@/components/MapView";
import { RISK_ZONES, type RiskZone } from "@/lib/safety-data";
import { CCTV_CAMERAS } from "@/lib/cctv-data";
import { haversineDistance, formatDistance } from "@/lib/geo";

// SafeHer color scheme
// Primary: #5E5CE6 | Red: #FF3B30 | Green: #34C759 | Purple: #AF52DE | Orange: #FF9500

interface RiskZoneWithDistance extends RiskZone {
  distance: number;
}

function getColor(score: number): string {
  return score > 60 ? "#FF3B30" : score > 40 ? "#FF9500" : "#FFCC00";
}
function getLevel(score: number): string {
  return score > 60 ? "High" : score > 40 ? "Medium" : "Low";
}
function getRiskEmoji(score: number): string {
  return score > 60 ? "🔴" : score > 40 ? "🟠" : "🟡";
}

export function CrimeRiskScreen() {
  const showScreen = useAppStore((s) => s.showScreen);
  const userLocation = useAppStore((s) => s.userLocation);
  const safetyLayers = useAppStore((s) => s.safetyLayers);
  const cctvEnabled =
    safetyLayers.find((l) => l.id === "cctv-coverage")?.enabled ?? false;

  // Sort risk zones by distance to user
  const riskZonesWithDistance: RiskZoneWithDistance[] = RISK_ZONES.map((z) => ({
    ...z,
    distance: userLocation
      ? haversineDistance(userLocation.lat, userLocation.lng, z.lat, z.lng)
      : 0,
  })).sort((a, b) => a.distance - b.distance);

  const nearbyRisks = riskZonesWithDistance
    .filter((z) => z.distance < 5000)
    .slice(0, 3);
  const safeAreas = riskZonesWithDistance
    .filter((z) => z.riskScore < 30)
    .slice(0, 3);

  // Map markers for risk zones
  const riskMarkers: MapMarker[] = riskZonesWithDistance
    .filter((z) => z.distance < 8000)
    .map((z) => ({
      lat: z.lat,
      lng: z.lng,
      color: getColor(z.riskScore),
      popup: `${z.name}\nRisk Score: ${z.riskScore}/100`,
    }));

  // CCTV markers (if layer enabled and within 5km)
  const cctvMarkers: MapMarker[] =
    cctvEnabled && userLocation
      ? CCTV_CAMERAS.filter(
          (cam) =>
            haversineDistance(userLocation.lat, userLocation.lng, cam.lat, cam.lng) <
            5000
        ).map((cam) => ({
          lat: cam.lat,
          lng: cam.lng,
          color: "#AF52DE",
          popup: `📹 ${cam.name}\n${cam.area}`,
        }))
      : [];

  const mapMarkers: MapMarker[] = [
    ...(userLocation
      ? [{ lat: userLocation.lat, lng: userLocation.lng, color: "#5E5CE6" }]
      : []),
    ...riskMarkers,
    ...cctvMarkers,
  ];

  const nearbyCctvCount =
    cctvEnabled && userLocation
      ? CCTV_CAMERAS.filter(
          (cam) =>
            haversineDistance(userLocation.lat, userLocation.lng, cam.lat, cam.lng) <
            5000
        ).length
      : 0;

  const hasHighRiskNearby =
    !!nearbyRisks[0] && nearbyRisks[0].riskScore > 60;

  return (
    <View style={styles.container}>
      <ScreenHeader title="Crime Risk Map" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Map with risk zones */}
        <View style={styles.mapWrap}>
          {userLocation ? (
            <View style={styles.mapInner}>
              <MapView center={userLocation} zoom={12} markers={mapMarkers} />
            </View>
          ) : (
            <View style={styles.mapLoading}>
              <ActivityIndicator size="large" color="#5E5CE6" />
            </View>
          )}
          {/* Crime risk badge */}
          <View style={styles.riskBadge}>
            <PulseDot color="#FFFFFF" />
            <Text style={styles.riskBadgeText}>Risk Zone Map</Text>
          </View>
        </View>

        {/* High Risk Warning (if nearby) */}
        {hasHighRiskNearby && (
          <View style={styles.warningWrap}>
            <HighRiskWarning
              name={nearbyRisks[0].name}
              distance={nearbyRisks[0].distance}
              riskScore={nearbyRisks[0].riskScore}
              onFindRoute={() => showScreen("route")}
            />
          </View>
        )}

        {/* Risk Areas List */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <TrendingDown color="#FF3B30" size={16} strokeWidth={2.5} />
            <Text style={styles.sectionTitle}>Risk Areas Near You</Text>
          </View>
          <View style={styles.sectionList}>
            {nearbyRisks.map((area, i) => (
              <RiskAreaCard key={`risk-${i}`} area={area} />
            ))}
          </View>
        </View>

        {/* Safe Areas */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Shield color="#34C759" size={16} strokeWidth={2.5} fill="#34C759" />
            <Text style={styles.sectionTitle}>Safer Areas Nearby</Text>
          </View>
          <View style={styles.sectionList}>
            {safeAreas.map((area, i) => (
              <SafeAreaCard key={`safe-${i}`} area={area} />
            ))}
          </View>
        </View>

        {/* CCTV Surveillance Coverage */}
        {cctvEnabled && (
          <View style={styles.section}>
            <View style={styles.cctvCard}>
              <View style={styles.cctvHeader}>
                <Video color="#AF52DE" size={20} strokeWidth={2.5} />
                <Text style={styles.cctvTitle}>CCTV Surveillance Coverage</Text>
              </View>
              <Text style={styles.cctvDesc}>
                {nearbyCctvCount} CCTV cameras monitoring within 5km of your
                location. Areas with CCTV coverage are safer.
              </Text>
              <TouchableOpacity
                onPress={() => showScreen("nearby")}
                style={styles.cctvBtn}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel="View all CCTV cameras"
              >
                <Text style={styles.cctvBtnText}>View All CCTV Cameras</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

/* ---------------- Sub-components ---------------- */

function PulseDot({ color }: { color: string }) {
  const pulse = React.useRef(new Animated.Value(0));
  const [opacity, setOpacity] = React.useState(1);
  React.useEffect(() => {
    const animValue = pulse.current;
    const loop = Animated.loop(
      Animated.timing(animValue, {
        toValue: 1,
        duration: 1200,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      })
    );
    animValue.addListener(({ value }) => setOpacity(1 - value * 0.7));
    loop.start();
    return () => { loop.stop(); animValue.removeAllListeners(); };
  }, []);

  return (
    <Animated.View
      style={[styles.pulseDot, { backgroundColor: color, opacity }]}
    />
  );
}

function HighRiskWarning({
  name,
  distance,
  riskScore,
  onFindRoute,
}: {
  name: string;
  distance: number;
  riskScore: number;
  onFindRoute: () => void;
}) {
  return (
    <LinearGradient
      colors={["#FF3B30", "#FF6B5C"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.warningCard}
    >
      <View style={styles.warningRow}>
        <View style={styles.warningIcon}>
          <AlertTriangle color="#FFFFFF" size={20} strokeWidth={2.5} />
        </View>
        <View style={styles.warningContent}>
          <View style={styles.warningHeaderRow}>
            <PulseDot color="#FFFFFF" />
            <Text style={styles.warningHeader}>HIGH RISK AREA</Text>
          </View>
          <Text style={styles.warningName}>
            {name} — {formatDistance(distance)} away
          </Text>
          <Text style={styles.warningDesc}>
            Risk score {riskScore}/100. Consider taking an alternative route.
          </Text>
          <TouchableOpacity
            onPress={onFindRoute}
            style={styles.warningBtn}
            activeOpacity={0.9}
            accessibilityRole="button"
            accessibilityLabel="Find safer route"
          >
            <Text style={styles.warningBtnText}>Find Safer Route</Text>
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
}

function RiskAreaCard({ area }: { area: RiskZoneWithDistance }) {
  const color = getColor(area.riskScore);
  return (
    <View style={styles.riskCard}>
      <View style={[styles.riskBar, { backgroundColor: color }]} />
      <View style={styles.riskCardInfo}>
        <View style={styles.riskCardNameRow}>
          <MapPin color="#71717A" size={14} strokeWidth={2.5} />
          <Text style={styles.riskCardName} numberOfLines={1}>
            {area.name}
          </Text>
        </View>
        <Text style={styles.riskCardMeta}>
          Risk score {area.riskScore}/100 · {formatDistance(area.distance)} away
        </Text>
      </View>
      <View style={[styles.riskBadgePill, { backgroundColor: color }]}>
        <Text style={styles.riskBadgePillText}>{getLevel(area.riskScore)}</Text>
      </View>
    </View>
  );
}

function SafeAreaCard({ area }: { area: RiskZoneWithDistance }) {
  const safetyScore = 100 - area.riskScore;
  return (
    <View style={styles.safeCard}>
      <View style={styles.safeScoreBadge}>
        <Text style={styles.safeScoreText}>{safetyScore}</Text>
      </View>
      <View style={styles.safeCardInfo}>
        <Text style={styles.safeCardName} numberOfLines={1}>
          {area.name}
        </Text>
        <Text style={styles.safeCardMeta}>
          Safety score {safetyScore}/100 · {formatDistance(area.distance)} away
        </Text>
      </View>
      <View style={styles.safePill}>
        <Text style={styles.safePillText}>SAFE</Text>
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
    paddingBottom: 16,
  },
  mapInner: {
    height: 240,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#E8F0FA",
  },
  mapLoading: {
    height: 240,
    borderRadius: 24,
    backgroundColor: "#E8F0FA",
    alignItems: "center",
    justifyContent: "center",
  },
  riskBadge: {
    position: "absolute",
    top: 24,
    left: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: "#FF3B30",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  riskBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  /* High risk warning */
  warningWrap: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  warningCard: {
    borderRadius: 24,
    padding: 16,
    shadowColor: "#FF3B30",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  warningRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  warningIcon: {
    width: 40,
    height: 40,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  warningContent: {
    flex: 1,
  },
  warningHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  warningHeader: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  warningName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  warningDesc: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.9)",
    marginTop: 4,
    lineHeight: 16,
  },
  warningBtn: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignSelf: "flex-start",
  },
  warningBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FF3B30",
  },

  /* Sections */
  section: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1A1A2E",
  },
  sectionList: {
    gap: 8,
  },

  /* Risk card */
  riskCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.06)",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  riskBar: {
    width: 4,
    height: 40,
    borderRadius: 2,
  },
  riskCardInfo: {
    flex: 1,
    minWidth: 0,
  },
  riskCardNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  riskCardName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A2E",
    flexShrink: 1,
  },
  riskCardMeta: {
    fontSize: 12,
    color: "#71717A",
    marginTop: 2,
  },
  riskBadgePill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  riskBadgePillText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  /* Safe card */
  safeCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.06)",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  safeScoreBadge: {
    width: 40,
    height: 40,
    borderRadius: 16,
    backgroundColor: "rgba(52, 199, 89, 0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  safeScoreText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#34C759",
  },
  safeCardInfo: {
    flex: 1,
    minWidth: 0,
  },
  safeCardName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A2E",
  },
  safeCardMeta: {
    fontSize: 12,
    color: "#71717A",
    marginTop: 2,
  },
  safePill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: "rgba(52, 199, 89, 0.1)",
  },
  safePillText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#34C759",
  },

  /* CCTV card */
  cctvCard: {
    borderRadius: 16,
    backgroundColor: "rgba(175, 82, 222, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(175, 82, 222, 0.15)",
    padding: 16,
  },
  cctvHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  cctvTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1A1A2E",
  },
  cctvDesc: {
    fontSize: 12,
    color: "#71717A",
    marginBottom: 12,
    lineHeight: 16,
  },
  cctvBtn: {
    width: "100%",
    height: 36,
    borderRadius: 12,
    backgroundColor: "#AF52DE",
    alignItems: "center",
    justifyContent: "center",
  },
  cctvBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
