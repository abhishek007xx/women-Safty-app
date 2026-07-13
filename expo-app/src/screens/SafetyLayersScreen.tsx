import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  StyleSheet,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Shield, Info, ChevronRight } from "lucide-react-native";
import { useAppStore } from "@/store/app-store";
import { ScreenHeader } from "@/components/ScreenHeader";

// SafeHer color scheme
// Primary: #5E5CE6 | Red: #FF3B30 | Green: #34C759 | Purple: #AF52DE | Orange: #FF9500

export function SafetyLayersScreen() {
  const safetyLayers = useAppStore((s) => s.safetyLayers);
  const toggleLayer = useAppStore((s) => s.toggleLayer);
  const showScreen = useAppStore((s) => s.showScreen);

  const activeCount = safetyLayers.filter((l) => l.enabled).length;

  return (
    <View style={styles.container}>
      <ScreenHeader title="Safety Layers" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary card */}
        <LinearGradient
          colors={["#5E5CE6", "#AF52DE"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.summaryCard}
        >
          <View style={styles.summaryRow}>
            <View style={styles.summaryIcon}>
              <Shield color="#FFFFFF" size={26} strokeWidth={2.2} fill="#FFFFFF" />
            </View>
            <View style={styles.summaryText}>
              <Text style={styles.summaryTitle}>{activeCount} layers active</Text>
              <Text style={styles.summarySubtitle}>
                Customize your safety map view
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* Tip */}
        <View style={styles.tipCard}>
          <Info color="#FF9500" size={16} strokeWidth={2.5} />
          <Text style={styles.tipText}>
            Enable layers to see safety data overlaid on your map. More layers =
            better awareness.
          </Text>
        </View>

        {/* Layers List */}
        <View style={styles.list}>
          {safetyLayers.map((layer) => (
            <View key={layer.id} style={styles.layerCard}>
              <View
                style={[
                  styles.layerIcon,
                  { backgroundColor: `${layer.color}15` },
                ]}
              >
                <Text style={styles.layerIconText}>{layer.icon}</Text>
              </View>
              <View style={styles.layerInfo}>
                <Text style={styles.layerLabel}>{layer.label}</Text>
                <Text style={styles.layerDesc} numberOfLines={1}>
                  {layer.description}
                </Text>
              </View>
              <Switch
                value={layer.enabled}
                onValueChange={() => toggleLayer(layer.id)}
                trackColor={{ false: "#E4E4E7", true: "#34C759" }}
                thumbColor="#FFFFFF"
                ios_backgroundColor="#E4E4E7"
                accessibilityRole="switch"
                accessibilityLabel={`Toggle ${layer.label}`}
                accessibilityState={{ checked: layer.enabled }}
              />
            </View>
          ))}
        </View>

        {/* Crime Risk CTA */}
        <TouchableOpacity
          onPress={() => showScreen("crime-risk")}
          style={styles.ctaCard}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="View Crime Risk Map"
        >
          <View style={[styles.ctaIcon, { backgroundColor: "rgba(255, 59, 48, 0.10)" }]}>
            <Text style={styles.ctaIconText}>🔥</Text>
          </View>
          <View style={styles.ctaInfo}>
            <Text style={styles.ctaTitle}>View Crime Risk Map</Text>
            <Text style={styles.ctaDesc}>
              See heatmap of reported incidents
            </Text>
          </View>
          <ChevronRight color="#71717A" size={20} strokeWidth={2.5} />
        </TouchableOpacity>

        {/* CCTV Cameras CTA */}
        <TouchableOpacity
          onPress={() => showScreen("nearby")}
          style={[styles.ctaCard, { marginTop: 10 }]}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="View CCTV Cameras"
        >
          <View
            style={[styles.ctaIcon, { backgroundColor: "rgba(175, 82, 222, 0.10)" }]}
          >
            <Text style={styles.ctaIconText}>📹</Text>
          </View>
          <View style={styles.ctaInfo}>
            <Text style={styles.ctaTitle}>View CCTV Cameras</Text>
            <Text style={styles.ctaDesc}>
              100+ surveillance points across Delhi
            </Text>
          </View>
          <ChevronRight color="#71717A" size={20} strokeWidth={2.5} />
        </TouchableOpacity>
      </ScrollView>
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
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: 32,
  },

  /* Summary card */
  summaryCard: {
    borderRadius: 24,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#5E5CE6",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  summaryText: {
    flex: 1,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  summarySubtitle: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.9)",
    marginTop: 2,
  },

  /* Tip */
  tipCard: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: "rgba(255, 149, 0, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(255, 149, 0, 0.15)",
    marginBottom: 16,
  },
  tipText: {
    flex: 1,
    fontSize: 12,
    color: "rgba(26, 26, 46, 0.8)",
    lineHeight: 18,
  },

  /* List */
  list: {
    gap: 10,
  },
  layerCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.06)",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  layerIcon: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  layerIconText: {
    fontSize: 20,
  },
  layerInfo: {
    flex: 1,
    minWidth: 0,
  },
  layerLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A2E",
  },
  layerDesc: {
    fontSize: 12,
    color: "#71717A",
    marginTop: 2,
  },

  /* CTA cards */
  ctaCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.06)",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 16,
  },
  ctaIcon: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  ctaIconText: {
    fontSize: 20,
  },
  ctaInfo: {
    flex: 1,
    minWidth: 0,
  },
  ctaTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A2E",
  },
  ctaDesc: {
    fontSize: 12,
    color: "#71717A",
    marginTop: 2,
  },
});
