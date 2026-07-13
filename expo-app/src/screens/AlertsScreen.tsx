import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import {
  AlertTriangle,
  Info,
  Shield,
  Clock,
  MapPin,
  Bell,
  CheckCircle2,
  ChevronRight,
} from "lucide-react-native";
import { useAppStore, type SafetyAlert } from "@/store/app-store";
import { ScreenHeader } from "@/components/ScreenHeader";

// SafeHer color scheme
const COLORS = {
  primary: "#5E5CE6",
  red: "#FF3B30",
  green: "#34C759",
  purple: "#AF52DE",
  orange: "#FF9500",
  text: "#1A1A2E",
  muted: "#71717A",
  border: "rgba(0, 0, 0, 0.06)",
  cardBg: "#FFFFFF",
  bg: "#F4F4F6",
};

const alerts: SafetyAlert[] = [
  {
    id: "1",
    type: "high",
    title: "High Risk Area Detected",
    description:
      "You are approaching Barakhamba Road, which has 14 reported incidents this week.",
    time: "2 min ago",
    location: "Barakhamba Road, 250m ahead",
    icon: "⚠️",
  },
  {
    id: "2",
    type: "medium",
    title: "Incident Reported Nearby",
    description:
      "A harassment incident was reported 500m from your current location.",
    time: "18 min ago",
    location: "Janpath, New Delhi",
    icon: "🚨",
  },
  {
    id: "3",
    type: "info",
    title: "Route Deviation",
    description:
      "You deviated from your planned safe route by 200m. Consider returning to the route.",
    time: "1 hour ago",
    location: "Connaught Place",
    icon: "📍",
  },
  {
    id: "4",
    type: "low",
    title: "Low Light Area Ahead",
    description:
      "The next 300m of your route has poor street lighting. Stay alert.",
    time: "2 hours ago",
    location: "Ring Road Section",
    icon: "💡",
  },
  {
    id: "5",
    type: "info",
    title: "Safe Zone Entered",
    description:
      "You entered a well-monitored safe zone with 4 police stations nearby.",
    time: "3 hours ago",
    location: "Connaught Place",
    icon: "🛡️",
  },
  {
    id: "6",
    type: "medium",
    title: "Crowd Density Alert",
    description: "High crowd density detected at your destination. Stay cautious.",
    time: "5 hours ago",
    location: "Rajiv Chowk Metro",
    icon: "👥",
  },
];

type AlertType = "high" | "medium" | "low" | "info";

interface TypeConfig {
  color: string;
  label: string;
}

const typeConfig: Record<AlertType, TypeConfig> = {
  high: { color: COLORS.red, label: "HIGH" },
  medium: { color: COLORS.orange, label: "MEDIUM" },
  low: { color: COLORS.primary, label: "LOW" },
  info: { color: COLORS.green, label: "INFO" },
};

export function AlertsScreen() {
  const showScreen = useAppStore((s) => s.showScreen);

  return (
    <View style={styles.container}>
      <ScreenHeader title="Safety Alerts" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={[styles.summaryNumber, { color: COLORS.red }]}>1</Text>
            <Text style={styles.summaryLabel}>High</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={[styles.summaryNumber, { color: COLORS.orange }]}>
              2
            </Text>
            <Text style={styles.summaryLabel}>Medium</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={[styles.summaryNumber, { color: COLORS.green }]}>
              3
            </Text>
            <Text style={styles.summaryLabel}>Resolved</Text>
          </View>
        </View>

        {/* Alerts list */}
        <View style={styles.section}>
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>Recent Alerts</Text>
            <TouchableOpacity activeOpacity={0.6}>
              <Text style={styles.markAll}>Mark all read</Text>
            </TouchableOpacity>
          </View>

          {alerts.map((alert) => {
            const config = typeConfig[alert.type];
            return (
              <View
                key={alert.id}
                style={[
                  styles.alertCard,
                  {
                    borderLeftWidth: 3,
                    borderLeftColor: config.color,
                  },
                ]}
              >
                <View style={styles.alertRow}>
                  <View
                    style={[
                      styles.alertIconWrap,
                      { backgroundColor: `${config.color}1A` },
                    ]}
                  >
                    <Text style={styles.alertEmoji}>{alert.icon}</Text>
                  </View>
                  <View style={styles.alertBody}>
                    <View style={styles.alertTitleRow}>
                      <Text style={styles.alertTitle} numberOfLines={1}>
                        {alert.title}
                      </Text>
                      <View
                        style={[
                          styles.alertBadge,
                          { backgroundColor: config.color },
                        ]}
                      >
                        <Text style={styles.alertBadgeText}>
                          {config.label}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.alertDesc}>{alert.description}</Text>
                    <View style={styles.alertMetaRow}>
                      <View style={styles.alertMetaItem}>
                        <MapPin color={COLORS.muted} size={12} />
                        <Text style={styles.alertMetaText}>
                          {alert.location}
                        </Text>
                      </View>
                      <View style={styles.alertMetaItem}>
                        <Clock color={COLORS.muted} size={12} />
                        <Text style={styles.alertMetaText}>{alert.time}</Text>
                      </View>
                    </View>
                    {alert.type === "high" && (
                      <TouchableOpacity
                        style={styles.saferRouteBtn}
                        onPress={() => showScreen("route")}
                        activeOpacity={0.85}
                      >
                        <Text style={styles.saferRouteText}>
                          Find Safer Route
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        {/* Alert preferences CTA */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.preferencesCard}
            activeOpacity={0.7}
          >
            <View style={styles.preferencesIconWrap}>
              <Bell color={COLORS.primary} size={20} />
            </View>
            <View style={styles.preferencesBody}>
              <Text style={styles.preferencesTitle}>Alert Preferences</Text>
              <Text style={styles.preferencesSub}>
                Manage notification types and frequency
              </Text>
            </View>
            <ChevronRight color={COLORS.muted} size={18} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  // Summary
  summaryRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summaryNumber: {
    fontSize: 22,
    fontWeight: "700",
  },
  summaryLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: COLORS.muted,
    textTransform: "uppercase",
    marginTop: 2,
    letterSpacing: 0.4,
  },
  // Section
  section: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  listTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
  },
  markAll: {
    fontSize: 12,
    fontWeight: "500",
    color: COLORS.primary,
  },
  // Alert card
  alertCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
  },
  alertRow: {
    flexDirection: "row",
    gap: 12,
  },
  alertIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  alertEmoji: {
    fontSize: 18,
  },
  alertBody: {
    flex: 1,
  },
  alertTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  alertTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
  },
  alertBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
  },
  alertBadgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  alertDesc: {
    fontSize: 12,
    color: COLORS.muted,
    lineHeight: 18,
  },
  alertMetaRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  alertMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  alertMetaText: {
    fontSize: 10,
    color: COLORS.muted,
  },
  saferRouteBtn: {
    marginTop: 12,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.red,
    alignItems: "center",
    justifyContent: "center",
  },
  saferRouteText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  // Preferences
  preferencesCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  preferencesIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 16,
    backgroundColor: "rgba(94, 92, 230, 0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  preferencesBody: {
    flex: 1,
  },
  preferencesTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
  },
  preferencesSub: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 2,
  },
});
