"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store/app-store";
import { StatusBar } from "@/components/app/status-bar";
import { BottomNav } from "@/components/app/bottom-nav";
import { SplashScreen } from "@/screens/splash-screen";
import { LoginScreen } from "@/screens/login-screen";
import { ProfileSetupScreen } from "@/screens/profile-setup-screen";
import { HomeScreen } from "@/screens/home-screen";
import { RouteScreen } from "@/screens/route-screen";
import { SafetyLayersScreen } from "@/screens/safety-layers-screen";
import { CrimeRiskScreen } from "@/screens/crime-risk-screen";
import { SosScreen } from "@/screens/sos-screen";
import { NearbyScreen } from "@/screens/nearby-screen";
import { LiveLocationScreen } from "@/screens/live-location-screen";
import { AlertsScreen } from "@/screens/alerts-screen";
import { AssistantScreen } from "@/screens/assistant-screen";
import { ProfileScreen } from "@/screens/profile-screen";
import { ActiveTripScreen } from "@/screens/active-trip-screen";

const screensWithNav = ["home", "route", "alerts", "profile", "nearby", "live-location", "assistant", "safety-layers", "crime-risk"];

export default function Home() {
  const currentScreen = useAppStore((s) => s.currentScreen);
  const showScreen = useAppStore((s) => s.showScreen);
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);

  // Auto transition from splash to login after 2.5s
  useEffect(() => {
    if (currentScreen === "splash") {
      const timer = setTimeout(() => {
        showScreen(isAuthenticated ? "home" : "login");
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [currentScreen, isAuthenticated, showScreen]);

  const showBottomNav = screensWithNav.includes(currentScreen) && currentScreen !== "sos";

  const renderScreen = () => {
    switch (currentScreen) {
      case "splash": return <SplashScreen />;
      case "login": return <LoginScreen />;
      case "profile-setup": return <ProfileSetupScreen />;
      case "home": return <HomeScreen />;
      case "route": return <RouteScreen />;
      case "safety-layers": return <SafetyLayersScreen />;
      case "crime-risk": return <CrimeRiskScreen />;
      case "sos": return <SosScreen />;
      case "nearby": return <NearbyScreen />;
      case "live-location": return <LiveLocationScreen />;
      case "alerts": return <AlertsScreen />;
      case "assistant": return <AssistantScreen />;
      case "profile": return <ProfileScreen />;
      case "active-trip": return <ActiveTripScreen />;
      default: return <HomeScreen />;
    }
  };

  const isFullScreen = currentScreen === "splash" || currentScreen === "login" || currentScreen === "sos";

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50 md:p-6">
      {/* Phone Frame */}
      <div className="relative w-full md:w-[390px] h-screen md:h-[844px] bg-white md:rounded-[48px] md:shadow-2xl md:border-[10px] md:border-slate-900 overflow-hidden flex flex-col">
        {/* Notch (desktop only) */}
        <div className="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-[120px] h-[32px] bg-slate-900 rounded-b-2xl z-50" />

        {/* Status Bar (hidden on splash/login full immersive screens) */}
        {!isFullScreen && <StatusBar />}

        {/* Screen Content */}
        <div className="flex-1 overflow-hidden flex flex-col relative">
          {renderScreen()}
        </div>

        {/* Bottom Navigation */}
        {showBottomNav && <BottomNav />}
      </div>
    </div>
  );
}
