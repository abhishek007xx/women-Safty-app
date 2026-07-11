"use client";

import { AlertTriangle, MapPin, TrendingDown, Shield } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { ScreenHeader } from "@/components/app/screen-header";
import { MapView } from "@/components/app/map-view";

export function CrimeRiskScreen() {
  const showScreen = useAppStore((s) => s.showScreen);

  const riskAreas = [
    { name: "Barakhamba Road", level: "High", incidents: 14, color: "#FF3B30", time: "Last 7 days" },
    { name: "Old Delhi Market", level: "Medium", incidents: 8, color: "#FF9500", time: "Last 7 days" },
    { name: "Ring Road Section", level: "Medium", incidents: 6, color: "#FF9500", time: "Last 7 days" },
  ];

  const safeAreas = [
    { name: "Connaught Place", score: 92, stations: 4 },
    { name: "India Gate", score: 95, stations: 3 },
    { name: "Parliament Street", score: 89, stations: 5 },
  ];

  return (
    <div className="flex-1 flex flex-col bg-muted/30 overflow-hidden">
      <ScreenHeader title="Crime Risk Map" />

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {/* Map with heatmap */}
        <div className="px-5 pt-3 pb-4">
          <div className="relative h-60 rounded-3xl overflow-hidden shadow-sm">
            <MapView variant="crime" showHeatmap showUserPin className="w-full h-full" />
          </div>
        </div>

        {/* High Risk Warning */}
        <div className="px-5 pb-4">
          <div className="rounded-3xl bg-gradient-to-br from-[#FF3B30] to-[#FF6B5C] p-4 text-white shadow-lg shadow-red-500/20">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                <AlertTriangle className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  <h3 className="text-sm font-bold uppercase tracking-wide">High Risk Area</h3>
                </div>
                <p className="text-sm font-semibold">Barakhamba Road — 250m ahead</p>
                <p className="text-xs opacity-90 mt-1">
                  14 incidents reported in the last 7 days. Consider taking an alternative route.
                </p>
                <button
                  onClick={() => showScreen("route")}
                  className="mt-3 px-4 py-2 rounded-xl bg-white text-red-500 text-xs font-bold hover:bg-white/90 transition"
                >
                  Find Safer Route
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Risk Areas List */}
        <div className="px-5 pb-4">
          <h3 className="text-sm font-bold text-foreground mb-2 px-1 flex items-center gap-1.5">
            <TrendingDown className="h-4 w-4 text-red-500" />
            Risk Areas Near You
          </h3>
          <div className="space-y-2">
            {riskAreas.map((area, i) => (
              <div key={i} className="bg-white rounded-2xl p-3.5 border border-border/50 flex items-center gap-3">
                <div className="w-1 h-10 rounded-full" style={{ backgroundColor: area.color }} />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-sm font-semibold text-foreground">{area.name}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{area.incidents} incidents · {area.time}</p>
                </div>
                <span
                  className="text-[10px] px-2 py-1 rounded-full font-bold text-white"
                  style={{ backgroundColor: area.color }}
                >
                  {area.level}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Safe Areas */}
        <div className="px-5 pb-5">
          <h3 className="text-sm font-bold text-foreground mb-2 px-1 flex items-center gap-1.5">
            <Shield className="h-4 w-4 text-[#34C759]" fill="currentColor" />
            Nearby Safe Zones
          </h3>
          <div className="space-y-2">
            {safeAreas.map((area, i) => (
              <div key={i} className="bg-white rounded-2xl p-3.5 border border-border/50 flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#34C759]/10 flex items-center justify-center shrink-0">
                  <span className="text-sm font-bold text-[#34C759]">{area.score}</span>
                </div>
                <div className="flex-1">
                  <span className="text-sm font-semibold text-foreground">{area.name}</span>
                  <p className="text-xs text-muted-foreground mt-0.5">{area.stations} police stations nearby</p>
                </div>
                <span className="text-[10px] px-2 py-1 rounded-full bg-[#34C759]/10 text-[#34C759] font-bold">SAFE</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
