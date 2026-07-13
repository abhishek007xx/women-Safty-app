"use client";

import { useState, useEffect } from "react";
import { Signal, Wifi, WifiOff, BatteryFull, BatteryMedium, BatteryLow, BatteryWarning } from "lucide-react";

export function StatusBar({ dark = false }: { dark?: boolean }) {
  const [time, setTime] = useState("");
  const [isOnline, setIsOnline] = useState(() => typeof navigator !== "undefined" ? navigator.onLine : true);
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [batteryCharging, setBatteryCharging] = useState(false);

  // Update clock every second
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, "0");
      // Format: "3:45 PM" style
      const period = hours >= 12 ? "PM" : "AM";
      const displayHours = hours % 12 || 12;
      setTime(`${displayHours}:${minutes} ${period}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Track online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Track battery level
  useEffect(() => {
    let battery: { level: number; charging: boolean; addEventListener: (event: string, handler: () => void) => void; removeEventListener: (event: string, handler: () => void) => void } | null = null;

    const updateBattery = () => {
      if (battery) {
        setBatteryLevel(Math.round(battery.level * 100));
        setBatteryCharging(battery.charging);
      }
    };

    // Battery API (not supported in all browsers — Safari/Firefox)
    const nav = navigator as Navigator & { getBattery?: () => Promise<{ level: number; charging: boolean; addEventListener: (event: string, handler: () => void) => void; removeEventListener: (event: string, handler: () => void) => void }> };
    if (nav.getBattery) {
      nav.getBattery().then((b) => {
        battery = b;
        updateBattery();
        b.addEventListener("levelchange", updateBattery);
        b.addEventListener("chargingchange", updateBattery);
      }).catch(() => {
        // Battery API not available — leave as null (icons show generic)
      });
    }

    return () => {
      if (battery) {
        battery.removeEventListener("levelchange", updateBattery);
        battery.removeEventListener("chargingchange", updateBattery);
      }
    };
  }, []);

  const color = dark ? "text-white" : "text-foreground";

  // Choose battery icon based on level
  const BatteryIcon = batteryLevel === null
    ? BatteryFull
    : batteryLevel > 80
    ? BatteryFull
    : batteryLevel > 40
    ? BatteryMedium
    : batteryLevel > 15
    ? BatteryLow
    : BatteryWarning;

  return (
    <div className={`flex items-center justify-between px-6 pt-3 pb-1 ${color}`}>
      <span className="text-[15px] font-semibold tracking-tight tabular-nums">{time || "--:--"}</span>
      <div className="flex items-center gap-1.5">
        {/* Signal indicator (always show, represents cellular) */}
        <Signal className="h-[14px] w-[14px]" fill="currentColor" strokeWidth={0} />
        {/* Real network status */}
        {isOnline ? (
          <Wifi className="h-[15px] w-[15px]" fill="currentColor" strokeWidth={0} />
        ) : (
          <WifiOff className="h-[15px] w-[15px] text-[#FF3B30]" fill="currentColor" strokeWidth={0} />
        )}
        {/* Real battery level */}
        <div className="flex items-center gap-0.5">
          <BatteryIcon
            className={`h-[18px] w-[18px] ${batteryLevel !== null && batteryLevel <= 15 && !batteryCharging ? "text-[#FF3B30]" : ""}`}
            fill="currentColor"
            strokeWidth={0}
          />
          {batteryLevel !== null && (
            <span className="text-[10px] font-medium tabular-nums">
              {batteryLevel}%
            </span>
          )}
          {batteryCharging && (
            <span className="text-[10px] font-bold text-[#34C759]">⚡</span>
          )}
        </div>
      </div>
    </div>
  );
}
