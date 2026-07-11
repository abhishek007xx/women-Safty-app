"use client";

import { Home, Route, Bell, User, MapPin } from "lucide-react";
import { useAppStore, type ScreenId } from "@/store/app-store";

interface NavItem {
  id: ScreenId;
  label: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { id: "home", label: "Home", icon: <Home className="h-6 w-6" /> },
  { id: "route", label: "Routes", icon: <Route className="h-6 w-6" /> },
  { id: "alerts", label: "Alerts", icon: <Bell className="h-6 w-6" /> },
  { id: "profile", label: "Profile", icon: <User className="h-6 w-6" /> },
];

export function BottomNav() {
  const currentScreen = useAppStore((s) => s.currentScreen);
  const showScreen = useAppStore((s) => s.showScreen);

  const isActive = (id: ScreenId) => {
    if (id === "home") return ["home", "safety-layers", "crime-risk", "nearby", "live-location"].includes(currentScreen);
    if (id === "route") return ["route"].includes(currentScreen);
    if (id === "alerts") return ["alerts"].includes(currentScreen);
    if (id === "profile") return ["profile", "assistant"].includes(currentScreen);
    return false;
  };

  return (
    <nav className="flex items-center justify-around px-2 py-2 bg-white/90 backdrop-blur-xl border-t border-border/50 safe-bottom z-40">
      {navItems.map((item) => {
        const active = isActive(item.id);
        return (
          <button
            key={item.id}
            onClick={() => showScreen(item.id)}
            className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition active:scale-95"
          >
            <div className={`transition ${active ? "text-[#5E5CE6]" : "text-muted-foreground"}`}>
              {item.icon}
            </div>
            <span className={`text-[10px] font-medium transition ${active ? "text-[#5E5CE6]" : "text-muted-foreground"}`}>
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
