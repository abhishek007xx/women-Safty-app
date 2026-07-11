"use client";

import { Search, Mic, Share2, Route, MapPin, Phone, Layers, AlertTriangle, Sparkles, ChevronRight, Zap } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { MapView } from "@/components/app/map-view";

export function HomeScreen() {
  const showScreen = useAppStore((s) => s.showScreen);
  const user = useAppStore((s) => s.user);
  const safetyScore = useAppStore((s) => s.safetyScore);
  const triggerSOS = useAppStore((s) => s.triggerSOS);

  const quickActions = [
    { icon: Share2, label: "Share Live", color: "#5E5CE6", bg: "#5E5CE6", action: () => showScreen("live-location") },
    { icon: Route, label: "Safe Route", color: "#34C759", bg: "#34C759", action: () => showScreen("route") },
    { icon: MapPin, label: "Nearby", color: "#AF52DE", bg: "#AF52DE", action: () => showScreen("nearby") },
    { icon: Phone, label: "Helpline", color: "#FF9500", bg: "#FF9500", action: () => {} },
  ];

  return (
    <div className="flex-1 flex flex-col bg-muted/30 overflow-y-auto no-scrollbar">
      {/* Greeting */}
      <div className="px-5 pt-4 pb-3 bg-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Good morning,</p>
            <h1 className="text-xl font-bold text-foreground">{user?.name?.split(" ")[0] || "User"} 👋</h1>
          </div>
          <button
            onClick={() => showScreen("profile")}
            className="w-11 h-11 rounded-full bg-gradient-to-br from-[#5E5CE6] to-[#AF52DE] text-white font-semibold flex items-center justify-center shadow-md"
          >
            {(user?.name?.[0] || "U").toUpperCase()}
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-5 pb-3 bg-white">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <input
            placeholder="Search safe places, routes..."
            className="w-full h-11 pl-11 pr-11 rounded-2xl bg-muted/60 border border-border text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-[#5E5CE6]/30 transition"
          />
          <button className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center">
            <Mic className="h-4.5 w-4.5 text-[#5E5CE6]" />
          </button>
        </div>
      </div>

      {/* Map */}
      <div className="px-5 pb-3">
        <div className="relative h-52 rounded-3xl overflow-hidden shadow-sm">
          <MapView variant="home" showUserPin showSafeZones showPolicePins className="w-full h-full" />
          <button
            onClick={() => showScreen("safety-layers")}
            className="absolute left-3 bottom-3 px-3 py-2 rounded-xl glass shadow-md flex items-center gap-1.5 text-xs font-semibold text-foreground hover:bg-white/95 transition"
          >
            <Layers className="h-3.5 w-3.5 text-[#5E5CE6]" />
            Safety Layers
          </button>
        </div>
      </div>

      {/* Safety Score Card */}
      <div className="px-5 pb-3">
        <div className="rounded-3xl bg-gradient-to-br from-[#34C759] to-[#2BB24C] p-4 text-white shadow-lg shadow-green-500/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-28 h-28 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4" />
          <div className="relative flex items-center gap-4">
            {/* Circular Progress */}
            <div className="relative w-20 h-20 shrink-0">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="6" />
                <circle
                  cx="40" cy="40" r="34" fill="none" stroke="white" strokeWidth="6" strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 34}`}
                  strokeDashoffset={`${2 * Math.PI * 34 * (1 - safetyScore / 100)}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold leading-none">{safetyScore}</span>
                <span className="text-[10px] opacity-80">/ 100</span>
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                <span className="text-xs font-semibold uppercase tracking-wide opacity-90">Safe Zone</span>
              </div>
              <h3 className="text-lg font-bold leading-tight">You&apos;re in a safe area</h3>
              <p className="text-xs opacity-80 mt-0.5">Connaught Place, New Delhi</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-5 pb-3">
        <div className="grid grid-cols-4 gap-2">
          {quickActions.map((action, i) => (
            <button
              key={i}
              onClick={action.action}
              className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-white border border-border/50 hover:shadow-md transition active:scale-95"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${action.bg}15` }}
              >
                <action.icon className="h-5 w-5" style={{ color: action.color }} />
              </div>
              <span className="text-[11px] font-medium text-foreground text-center leading-tight">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* SOS Banner */}
      <div className="px-5 pb-3">
        <button
          onClick={triggerSOS}
          className="w-full p-4 rounded-3xl bg-gradient-to-r from-[#FF3B30] to-[#FF6B5C] text-white shadow-lg shadow-red-500/20 flex items-center justify-between hover:shadow-xl transition active:scale-[0.98]"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center animate-pulse-sos">
              <Zap className="h-6 w-6 text-white" fill="currentColor" />
            </div>
            <div className="text-left">
              <h3 className="text-base font-bold">Emergency SOS</h3>
              <p className="text-xs opacity-90">Tap to alert contacts instantly</p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 opacity-80" />
        </button>
      </div>

      {/* Alerts Preview */}
      <div className="px-5 pb-3">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-bold text-foreground">Safety Alerts</h3>
          <button onClick={() => showScreen("alerts")} className="text-xs font-medium text-[#5E5CE6]">
            View All
          </button>
        </div>
        <button
          onClick={() => showScreen("alerts")}
          className="w-full p-3.5 rounded-2xl bg-white border border-border/50 flex items-start gap-3 hover:shadow-md transition text-left"
        >
          <div className="w-9 h-9 rounded-xl bg-red-100 flex items-center justify-center shrink-0">
            <AlertTriangle className="h-4.5 w-4.5 text-red-500" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-foreground">High Risk Area</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-red-100 text-red-600 font-semibold">HIGH</span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">Nearby incident reported on Barakhamba Road</p>
            <span className="text-[10px] text-muted-foreground/70 mt-1 block">2 min ago</span>
          </div>
        </button>
      </div>

      {/* AI Assistant */}
      <div className="px-5 pb-5">
        <button
          onClick={() => showScreen("assistant")}
          className="w-full p-4 rounded-3xl bg-gradient-to-br from-[#5E5CE6] to-[#AF52DE] text-white shadow-lg shadow-[#5E5CE6]/20 flex items-center gap-3 hover:shadow-xl transition active:scale-[0.98]"
        >
          <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1 text-left">
            <h3 className="text-sm font-bold">AI Safety Assistant</h3>
            <p className="text-xs opacity-90">Ask me anything about your safety</p>
          </div>
          <ChevronRight className="h-5 w-5 opacity-80" />
        </button>
      </div>
    </div>
  );
}
