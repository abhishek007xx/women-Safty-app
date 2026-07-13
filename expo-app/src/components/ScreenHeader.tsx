import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { useAppStore } from "@/store/app-store";

// SafeHer color scheme
// Primary blue: #5E5CE6 | Red: #FF3B30 | Green: #34C759 | Purple: #AF52DE | Orange: #FF9500

interface Props {
  title: string;
  /** Optional subtitle shown under the title. */
  subtitle?: string;
  /** Override the default back navigation. */
  onBack?: () => void;
  /** Optional node rendered on the right (e.g. an action button). */
  rightAction?: React.ReactNode;
}

/**
 * ScreenHeader — a sticky-style header with a back chevron on the left,
 * centered title (and optional subtitle), and a right action slot.
 * Matches the web app's ScreenHeader visual design:
 *  - white semi-transparent background
 *  - bottom border
 *  - 36px circular back button
 *  - 17px semibold title
 */
export function ScreenHeader({ title, subtitle, onBack, rightAction }: Props) {
  const goBack = useAppStore((s) => s.goBack);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={onBack || goBack}
        style={styles.backBtn}
        activeOpacity={0.5}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <ChevronLeft color="#1A1A2E" size={26} strokeWidth={2.2} />
      </TouchableOpacity>

      <View style={styles.titleWrap}>
        <Text style={styles.title} numberOfLines={1} ellipsizeMode="tail">
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1} ellipsizeMode="tail">
            {subtitle}
          </Text>
        ) : null}
      </View>

      <View style={styles.right}>{rightAction}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.06)",
  },
  backBtn: {
    width: 36,
    height: 36,
    marginLeft: -4,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
  },
  titleWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1A1A2E",
    textAlign: "center",
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 12,
    color: "#71717A",
    marginTop: 1,
    textAlign: "center",
  },
  right: {
    width: 36,
    alignItems: "flex-end",
    justifyContent: "center",
  },
});
