import React, { useEffect } from "react";
import { AppNavigator } from "@/navigation/AppNavigator";
import { useAppStore } from "@/store/app-store";

export default function App() {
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

  return <AppNavigator />;
}
