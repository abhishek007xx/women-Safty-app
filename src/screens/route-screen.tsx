"use client";

import { useState } from "react";
import { MapPin, Navigation, Clock, Footprints, Car, Bus, Shield, Leaf, AlertTriangle } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { ScreenHeader } from "@/components/app/screen-header";
import { MapView } from "@/components/app/map-view";

export function RouteScreen() {
  const showScreen = useAppStore((s) => s.showScreen);
  const destination = useAppStore((s) => s.destination);
  const setDestination = useAppStore((s) => s.setDestination);
  const transportMode = useAppStore((s) => s.transportMode);
  const setTransportMode = useAppStore((s) => s.setTransportMode);
  const [selectedRoute, setSelectedRoute] = useState(0);

  const modes = [
    { id: "walking" as const, icon: Footprints, label: "Walk" },
    { id: "driving" as const, icon: Car, label: "Cab" },
    { id: "transit" as const, icon: Bus, label: "Transit" },
  ];

  const routes = [
    { id: 0, name: "Safest Route", time: "18 min", distance: "1.2 km", score: 92, badge: "Recommended", color: "#34C759", desc: "Well-lit streets, 3 police stations nearby" },
    { id: 1, name: "Fastest Route", time: "12 min", distance: "0.9 km", score: 74, badge: "Faster", color: "#FF9500", desc: "Passes through 1 low-light area" },
    { id: 2, name: "Alternative Route", time: "22 min", distance: "1.5 km", score: 88, badge: "Scenic", color: "#5E5CE6", desc: "Through park area, moderate lighting" },
  ];

  return (
    <div className="flex-1 flex flex-col bg-muted/30 overflow-hidden">
      <ScreenHeader title="Safe Route" />

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {/* Map */}
        <div className="px-5 pt-3 pb-4">
          <div className="relative h-56 rounded-3xl overflow-hidden shadow-sm">
            <MapView variant="route" showRoute showUserPin showDestPin showSafeZones className="w-full h-full" />

            {/* Location & Destination overlay */}
            <div className="absolute left-3 right-3 bottom-3 glass rounded-2xl p-3 shadow-md">
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-center pt-1">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#5E5CE6] border-2 border-white shadow" />
                  <div className="w-0.5 h-5 bg-border" />
                  <MapPin className="h-4 w-4 text-red-500" fill="currentColor" />
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <div>
                    <p className="text-[10px] text-muted-foreground font-semibold uppercase">From</p>
                    <p className="text-xs font-semibold text-foreground truncate">Connaught Place, Current Location</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground font-semibold uppercase">To</p>
                    <p className="text-xs font-semibold text-foreground truncate">{destination || "Delhi Metro Station"}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Destination Input */}
        <div className="px-5 pb-3">
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1.5 block">Destination</label>
          <div className="relative">
            <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-red-500" />
            <input
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Where are you going?"
              className="w-full h-11 pl-10 pr-3 rounded-2xl bg-white border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#5E5CE6]/30 focus:border-[#5E5CE6] transition"
            />
          </div>
        </div>

        {/* Transport Modes */}
        <div className="px-5 pb-4">
          <div className="flex gap-2">
            {modes.map((mode) => (
              <button
                key={mode.id}
                onClick={() => setTransportMode(mode.id)}
                className={`flex-1 h-12 rounded-2xl flex items-center justify-center gap-1.5 text-sm font-semibold transition active:scale-95 ${
                  transportMode === mode.id
                    ? "bg-[#5E5CE6] text-white shadow-md shadow-[#5E5CE6]/30"
                    : "bg-white border border-border text-foreground"
                }`}
              >
                <mode.icon className="h-4 w-4" />
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* Route Options */}
        <div className="px-5 pb-3">
          <h3 className="text-sm font-bold text-foreground mb-2 px-1">Route Options</h3>
          <div className="space-y-2.5">
            {routes.map((route) => (
              <button
                key={route.id}
                onClick={() => setSelectedRoute(route.id)}
                className={`w-full p-4 rounded-2xl border-2 transition text-left ${
                  selectedRoute === route.id
                    ? "border-[#5E5CE6] bg-white shadow-md"
                    : "border-border/50 bg-white"
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${route.color}15` }}>
                      <Shield className="h-4 w-4" style={{ color: route.color }} fill="currentColor" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-foreground">{route.name}</span>
                        <span
                          className="text-[10px] px-1.5 py-0.5 rounded-full font-semibold text-white"
                          style={{ backgroundColor: route.color }}
                        >
                          {route.badge}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{route.desc}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-foreground">{route.time}</p>
                    <p className="text-xs text-muted-foreground">{route.distance}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-border/40">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold" style={{ color: route.color }}>{route.score}</span>
                    <span className="text-[10px] text-muted-foreground">/100 safety</span>
                  </div>
                  {route.id === 0 && (
                    <div className="flex items-center gap-1 ml-auto text-[#34C759]">
                      <Leaf className="h-3 w-3" />
                      <span className="text-[10px] font-semibold">Well-lit</span>
                    </div>
                  )}
                  {route.id === 1 && (
                    <div className="flex items-center gap-1 ml-auto text-[#FF9500]">
                      <AlertTriangle className="h-3 w-3" />
                      <span className="text-[10px] font-semibold">Low light</span>
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Start Navigation */}
      <div className="px-5 py-3 bg-white border-t border-border/50 safe-bottom">
        <button
          onClick={() => showScreen("home")}
          className="w-full h-12 rounded-2xl bg-[#5E5CE6] text-white font-semibold text-[15px] shadow-lg shadow-[#5E5CE6]/30 hover:bg-[#4F4FD6] active:scale-[0.98] transition flex items-center justify-center gap-2"
        >
          <Navigation className="h-5 w-5" />
          Start Navigation
        </button>
      </div>
    </div>
  );
}
