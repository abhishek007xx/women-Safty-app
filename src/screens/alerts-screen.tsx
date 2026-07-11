"use client";

import { AlertTriangle, Info, Shield, Clock, MapPin, Bell, CheckCircle2 } from "lucide-react";
import { useAppStore, type SafetyAlert } from "@/store/app-store";
import { ScreenHeader } from "@/components/app/screen-header";

const alerts: SafetyAlert[] = [
  {
    id: "1",
    type: "high",
    title: "High Risk Area Detected",
    description: "You are approaching Barakhamba Road, which has 14 reported incidents this week.",
    time: "2 min ago",
    location: "Barakhamba Road, 250m ahead",
    icon: "⚠️",
  },
  {
    id: "2",
    type: "medium",
    title: "Incident Reported Nearby",
    description: "A harassment incident was reported 500m from your current location.",
    time: "18 min ago",
    location: "Janpath, New Delhi",
    icon: "🚨",
  },
  {
    id: "3",
    type: "info",
    title: "Route Deviation",
    description: "You deviated from your planned safe route by 200m. Consider returning to the route.",
    time: "1 hour ago",
    location: "Connaught Place",
    icon: "📍",
  },
  {
    id: "4",
    type: "low",
    title: "Low Light Area Ahead",
    description: "The next 300m of your route has poor street lighting. Stay alert.",
    time: "2 hours ago",
    location: "Ring Road Section",
    icon: "💡",
  },
  {
    id: "5",
    type: "info",
    title: "Safe Zone Entered",
    description: "You entered a well-monitored safe zone with 4 police stations nearby.",
    time: "3 hours ago",
    location: "Connaught Place",
    icon: "🛡️",
  },
  {
    id: "6",
    type: "medium",
    title: "Crowd Density Alert",
    description: "High crowd density detected at your destination. Stay cautious.",
    time: "5 hours ago",
    location: "Rajiv Chowk Metro",
    icon: "👥",
  },
];

const typeConfig = {
  high: { color: "#FF3B30", bg: "#FF3B30", label: "HIGH", icon: AlertTriangle },
  medium: { color: "#FF9500", bg: "#FF9500", label: "MEDIUM", icon: AlertTriangle },
  low: { color: "#5E5CE6", bg: "#5E5CE6", label: "LOW", icon: Info },
  info: { color: "#34C759", bg: "#34C759", label: "INFO", icon: CheckCircle2 },
};

export function AlertsScreen() {
  const showScreen = useAppStore((s) => s.showScreen);

  return (
    <div className="flex-1 flex flex-col bg-muted/30 overflow-hidden">
      <ScreenHeader title="Safety Alerts" />

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {/* Summary */}
        <div className="px-5 pt-3 pb-4">
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-white p-3 border border-border/50 text-center">
              <p className="text-2xl font-bold text-[#FF3B30]">1</p>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase">High</p>
            </div>
            <div className="rounded-2xl bg-white p-3 border border-border/50 text-center">
              <p className="text-2xl font-bold text-[#FF9500]">2</p>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase">Medium</p>
            </div>
            <div className="rounded-2xl bg-white p-3 border border-border/50 text-center">
              <p className="text-2xl font-bold text-[#34C759]">3</p>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase">Resolved</p>
            </div>
          </div>
        </div>

        {/* Alerts List */}
        <div className="px-5 pb-5">
          <div className="flex items-center justify-between mb-2 px-1">
            <h3 className="text-sm font-bold text-foreground">Recent Alerts</h3>
            <button className="text-xs font-medium text-[#5E5CE6]">Mark all read</button>
          </div>
          <div className="space-y-2.5">
            {alerts.map((alert) => {
              const config = typeConfig[alert.type];
              return (
                <div
                  key={alert.id}
                  className="bg-white rounded-2xl p-4 border border-border/50"
                  style={{ borderLeftWidth: "3px", borderLeftColor: config.color }}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center text-lg shrink-0"
                      style={{ backgroundColor: `${config.color}15` }}
                    >
                      {alert.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-bold text-foreground flex-1">{alert.title}</h4>
                        <span
                          className="text-[9px] px-1.5 py-0.5 rounded-full font-bold text-white shrink-0"
                          style={{ backgroundColor: config.bg }}
                        >
                          {config.label}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{alert.description}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          {alert.location}
                        </span>
                        <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {alert.time}
                        </span>
                      </div>
                      {alert.type === "high" && (
                        <button
                          onClick={() => showScreen("route")}
                          className="mt-3 w-full h-9 rounded-xl bg-[#FF3B30] text-white text-xs font-bold active:scale-[0.98] transition"
                        >
                          Find Safer Route
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Settings CTA */}
        <div className="px-5 pb-5">
          <button className="w-full p-4 rounded-2xl bg-white border border-border/50 flex items-center gap-3 hover:shadow-md transition text-left">
            <div className="w-10 h-10 rounded-2xl bg-[#5E5CE6]/10 flex items-center justify-center">
              <Bell className="h-5 w-5 text-[#5E5CE6]" />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-foreground">Alert Preferences</h4>
              <p className="text-xs text-muted-foreground">Manage notification types and frequency</p>
            </div>
            <span className="text-muted-foreground">›</span>
          </button>
        </div>
      </div>
    </div>
  );
}
