"use client";

import { Shield } from "lucide-react";

export function SplashScreen() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-gradient-to-br from-[#5E5CE6] via-[#7B5CE6] to-[#AF52DE] text-white px-8">
      <div className="relative mb-8">
        <div className="absolute inset-0 w-28 h-28 rounded-3xl bg-white/20 blur-2xl animate-pulse" />
        <div className="relative w-24 h-24 rounded-3xl bg-white/15 backdrop-blur-md border border-white/30 flex items-center justify-center shadow-2xl">
          <Shield className="h-12 w-12 text-white" fill="currentColor" />
        </div>
      </div>
      <h1 className="text-4xl font-bold tracking-tight mb-2">SafeHer</h1>
      <p className="text-white/80 text-base font-medium">Your Safety, Our Priority</p>

      <div className="absolute bottom-16 flex gap-1.5">
        <span className="w-2 h-2 rounded-full bg-white/80 animate-bounce" style={{ animationDelay: "0ms" }} />
        <span className="w-2 h-2 rounded-full bg-white/80 animate-bounce" style={{ animationDelay: "150ms" }} />
        <span className="w-2 h-2 rounded-full bg-white/80 animate-bounce" style={{ animationDelay: "300ms" }} />
      </div>
    </div>
  );
}
