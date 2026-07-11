"use client";

import { Signal, Wifi, BatteryFull } from "lucide-react";

export function StatusBar({ dark = false }: { dark?: boolean }) {
  const color = dark ? "text-white" : "text-foreground";
  return (
    <div className={`flex items-center justify-between px-6 pt-3 pb-1 ${color}`}>
      <span className="text-[15px] font-semibold tracking-tight">9:41</span>
      <div className="flex items-center gap-1.5">
        <Signal className="h-[14px] w-[14px]" fill="currentColor" strokeWidth={0} />
        <Wifi className="h-[15px] w-[15px]" fill="currentColor" strokeWidth={0} />
        <BatteryFull className="h-[18px] w-[18px]" fill="currentColor" strokeWidth={0} />
      </div>
    </div>
  );
}
