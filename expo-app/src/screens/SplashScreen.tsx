/* eslint-disable react-hooks/refs */
import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated, Easing } from "react-native";
import { Shield } from "lucide-react-native";

// SafeHer color scheme
// Primary blue: #5E5CE6 | Red: #FF3B30 | Green: #34C759 | Purple: #AF52DE | Orange: #FF9500

const PRIMARY = "#5E5CE6";

/**
 * SplashScreen — full-screen branded launch screen.
 *
 * Mirrors the web app's splash screen:
 *  - Solid #5E5CE6 background (web uses a blue→purple gradient; per the Expo
 *    task spec we use the solid primary color since CSS gradients aren't
 *    available in React Native without a gradient library).
 *  - Shield icon (filled, white, 64px) inside a frosted-glass style rounded
 *    box with a soft pulsing glow behind it.
 *  - "SafeHer" title (white, 36px, bold).
 *  - "Your Safety, Our Priority" subtitle (white, 16px).
 *  - Three bouncing dots at the bottom (white circles with staggered
 *    animation), matching the web's `animate-bounce` loader.
 *
 * Auto-transition to the login screen is handled by App.tsx (2.5s timer),
 * so this component only renders the visuals.
 */
export function SplashScreen() {
  // Three bouncing dots — each Animated.Value interpolates 0..1 to drive a
  // translateY from -8 (up) to 0 (down), then loops. Staggered delays mirror
  // the web's animationDelay: 0ms / 150ms / 300ms.
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;
  // Pulsing glow opacity behind the logo (mimics the web's `animate-pulse`).
  const glow = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const startBounce = (val: Animated.Value, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(val, {
            toValue: 1,
            duration: 400,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(val, {
            toValue: 0,
            duration: 400,
            easing: Easing.in(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    startBounce(dot1, 0);
    startBounce(dot2, 150);
    startBounce(dot3, 300);

    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 0.8,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(glow, {
          toValue: 0.4,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    return () => {
      dot1.stopAnimation();
      dot2.stopAnimation();
      dot3.stopAnimation();
      glow.stopAnimation();
    };
  }, [dot1, dot2, dot3, glow]);

  // Build an animated transform style that bounces a dot up and down.
  // The return type is intentionally inferred so the Animated.Interpolation
  // for translateY is accepted by Animated.View's style prop.
  const bounceStyle = (val: Animated.Value) => ({
    transform: [
      {
        translateY: val.interpolate({
          inputRange: [0, 1],
          outputRange: [-8, 0],
        }),
      },
    ],
  });

  return (
    <View style={styles.container}>
      <View style={styles.mainContent}>
        <View style={styles.logoWrap}>
          <Animated.View style={[styles.logoGlow, { opacity: glow }]} />
          <View style={styles.logoBox}>
            <Shield color="#FFFFFF" size={64} fill="#FFFFFF" strokeWidth={0} />
          </View>
        </View>

        <Text style={styles.title}>SafeHer</Text>
        <Text style={styles.subtitle}>Your Safety, Our Priority</Text>
      </View>

      <View style={styles.dots}>
        <Animated.View style={[styles.dot, bounceStyle(dot1)]} />
        <Animated.View style={[styles.dot, bounceStyle(dot2)]} />
        <Animated.View style={[styles.dot, bounceStyle(dot3)]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  mainContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  logoWrap: {
    position: "relative",
    width: 112,
    height: 112,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 32,
  },
  logoGlow: {
    position: "absolute",
    width: 128,
    height: 128,
    borderRadius: 32,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
  },
  logoBox: {
    width: 96,
    height: 96,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  title: {
    fontSize: 36,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.85)",
    fontWeight: "500",
  },
  dots: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingBottom: 64,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255, 255, 255, 0.85)",
  },
});

export default SplashScreen;
