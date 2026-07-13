import React from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView, View, StyleSheet } from "react-native";
import { useAppStore, type ScreenId } from "@/store/app-store";
import { SplashScreen } from "@/screens/SplashScreen";
import { LoginScreen } from "@/screens/LoginScreen";
import { ProfileSetupScreen } from "@/screens/ProfileSetupScreen";
import { HomeScreen } from "@/screens/HomeScreen";
import { RouteScreen } from "@/screens/RouteScreen";
import { SafetyLayersScreen } from "@/screens/SafetyLayersScreen";
import { CrimeRiskScreen } from "@/screens/CrimeRiskScreen";
import { SosScreen } from "@/screens/SosScreen";
import { NearbyScreen } from "@/screens/NearbyScreen";
import { LiveLocationScreen } from "@/screens/LiveLocationScreen";
import { AlertsScreen } from "@/screens/AlertsScreen";
import { AssistantScreen } from "@/screens/AssistantScreen";
import { ProfileScreen } from "@/screens/ProfileScreen";
import { ActiveTripScreen } from "@/screens/ActiveTripScreen";
import { BottomNav } from "@/components/BottomNav";

// Screens that should display the bottom navigation bar.
// Auth/immersive screens (splash, login, profile-setup, sos, active-trip)
// hide the nav for a focused full-screen experience — matching the web app.
const screensWithNav: ScreenId[] = [
  "home",
  "route",
  "alerts",
  "profile",
  "nearby",
  "live-location",
  "assistant",
  "safety-layers",
  "crime-risk",
];

// Screens with dark/colored backgrounds that need a light status bar
const lightStatusBarScreens: ScreenId[] = ["splash", "login", "sos"];

export function AppNavigator() {
  const currentScreen = useAppStore((s) => s.currentScreen);
  const showNav = screensWithNav.includes(currentScreen);
  const useLightStatusBar = lightStatusBarScreens.includes(currentScreen);

  const renderScreen = () => {
    switch (currentScreen) {
      case "splash":
        return <SplashScreen />;
      case "login":
        return <LoginScreen />;
      case "profile-setup":
        return <ProfileSetupScreen />;
      case "home":
        return <HomeScreen />;
      case "route":
        return <RouteScreen />;
      case "safety-layers":
        return <SafetyLayersScreen />;
      case "crime-risk":
        return <CrimeRiskScreen />;
      case "sos":
        return <SosScreen />;
      case "nearby":
        return <NearbyScreen />;
      case "live-location":
        return <LiveLocationScreen />;
      case "alerts":
        return <AlertsScreen />;
      case "assistant":
        return <AssistantScreen />;
      case "profile":
        return <ProfileScreen />;
      case "active-trip":
        return <ActiveTripScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style={useLightStatusBar ? "light" : "dark"} />
      <View style={styles.content}>{renderScreen()}</View>
      {showNav && <BottomNav />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  content: {
    flex: 1,
  },
});
