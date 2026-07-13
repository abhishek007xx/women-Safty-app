"use client";

import Image from "next/image";

export function SplashScreen() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-gradient-to-br from-[#1A1A2E] via-[#2D1B4E] to-[#5E5CE6] text-white px-8">
      <div className="relative mb-8">
        <div className="absolute inset-0 w-32 h-32 rounded-3xl bg-[#AF52DE]/30 blur-3xl animate-pulse" />
        <div className="relative w-28 h-28 rounded-3xl overflow-hidden bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl">
          <Image
            src="/wayguard-logo.png"
            alt="WayGuard Logo"
            fill
            className="object-contain"
            priority
          />
        </div>
      </div>
      <h1 className="text-4xl font-bold tracking-tight mb-2">
        Way<span className="text-[#FF3B5C]">Guard</span>
      </h1>
      <p className="text-white/80 text-sm font-medium tracking-widest uppercase">Your Way. Our Guard.</p>

      <div className="absolute bottom-16 flex gap-1.5">
        <span className="w-2 h-2 rounded-full bg-white/80 animate-bounce" style={{ animationDelay: "0ms" }} />
        <span className="w-2 h-2 rounded-full bg-white/80 animate-bounce" style={{ animationDelay: "150ms" }} />
        <span className="w-2 h-2 rounded-full bg-white/80 animate-bounce" style={{ animationDelay: "300ms" }} />
      </div>
    </div>
  );
}
