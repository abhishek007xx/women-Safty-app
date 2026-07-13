import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Home, Route, Bell, User } from "lucide-react-native";
import { useAppStore, type ScreenId } from "@/store/app-store";

// SafeHer color scheme
// Primary blue: #5E5CE6 | Red: #FF3B30 | Green: #34C759 | Purple: #AF52DE | Orange: #FF9500

const ACTIVE_COLOR = "#5E5CE6";
const INACTIVE_COLOR = "#999";

interface NavItem {
  id: ScreenId;
  label: string;
  // lucide-react-native icons are React components that accept { color, size }
  icon: React.ComponentType<{ color: string; size: number }>;
}

const navItems: NavItem[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "route", label: "Routes", icon: Route },
  { id: "alerts", label: "Alerts", icon: Bell },
  { id: "profile", label: "Profile", icon: User },
];

/**
 * Bottom navigation bar — mirrors the web app's BottomNav logic.
 *
 * Active-state matching (same as web):
 *  - Home tab lights up for: home, safety-layers, crime-risk, nearby, live-location
 *  - Routes tab lights up for: route
 *  - Alerts tab lights up for: alerts
 *  - Profile tab lights up for: profile, assistant
 */
export function BottomNav() {
  const currentScreen = useAppStore((s) => s.currentScreen);
  const showScreen = useAppStore((s) => s.showScreen);

  const isActive = (id: ScreenId): boolean => {
    if (id === "home") {
      return ["home", "safety-layers", "crime-risk", "nearby", "live-location"].includes(
        currentScreen
      );
    }
    if (id === "route") return currentScreen === "route";
    if (id === "alerts") return currentScreen === "alerts";
    if (id === "profile") return ["profile", "assistant"].includes(currentScreen);
    return false;
  };

  return (
    <View style={styles.container}>
      {navItems.map((item) => {
        const active = isActive(item.id);
        const color = active ? ACTIVE_COLOR : INACTIVE_COLOR;
        const Icon = item.icon;

        return (
          <TouchableOpacity
            key={item.id}
            style={styles.tab}
            onPress={() => showScreen(item.id)}
            activeOpacity={0.6}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: active }}
          >
            <Icon color={color} size={24} />
            <Text style={[styles.label, { color }]}>{item.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.08)",
    // Subtle shadow to lift the nav off the content
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 8,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  label: {
    fontSize: 10,
    fontWeight: "600",
    marginTop: 2,
    letterSpacing: 0.2,
  },
});
