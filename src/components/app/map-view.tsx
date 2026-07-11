"use client";

import { MapPin, Navigation, Shield } from "lucide-react";

interface MapViewProps {
  variant?: "home" | "route" | "crime" | "nearby" | "live" | "plain";
  className?: string;
  showRoute?: boolean;
  showUserPin?: boolean;
  showHeatmap?: boolean;
  showSafeZones?: boolean;
  showPolicePins?: boolean;
  showDestPin?: boolean;
  sharingDots?: boolean;
  children?: React.ReactNode;
}

export function MapView({
  variant = "home",
  className = "",
  showRoute = false,
  showUserPin = true,
  showHeatmap = false,
  showSafeZones = false,
  showPolicePins = false,
  showDestPin = false,
  sharingDots = false,
  children,
}: MapViewProps) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Base map background */}
      <div className="absolute inset-0 bg-[#E8F0FA]" />

      {/* Water area */}
      <div className="absolute top-0 right-0 w-[40%] h-[55%] bg-[#C5E0F5] rounded-bl-[60px]" />
      <div className="absolute bottom-0 left-0 w-[30%] h-[25%] bg-[#C5E0F5] rounded-tr-[40px]" />

      {/* Park / green area */}
      <div className="absolute top-[15%] left-[8%] w-[30%] h-[28%] bg-[#C8E6C9] rounded-[20px] opacity-80" />
      <div className="absolute bottom-[20%] right-[10%] w-[25%] h-[22%] bg-[#C8E6C9] rounded-[16px] opacity-80" />

      {/* Streets - horizontal */}
      <div className="absolute inset-0">
        <div className="absolute top-[28%] left-0 right-0 h-[10px] bg-white/80" />
        <div className="absolute top-[62%] left-0 right-0 h-[8px] bg-white/70" />
        <div className="absolute top-[85%] left-0 right-0 h-[6px] bg-white/60" />
      </div>
      {/* Streets - vertical */}
      <div className="absolute inset-0">
        <div className="absolute left-[25%] top-0 bottom-0 w-[10px] bg-white/80" />
        <div className="absolute left-[58%] top-0 bottom-0 w-[8px] bg-white/70" />
        <div className="absolute left-[82%] top-0 bottom-0 w-[6px] bg-white/60" />
      </div>

      {/* Diagonal road */}
      <div className="absolute top-[30%] left-[5%] w-[90%] h-[6px] bg-white/60 origin-left rotate-[12deg]" />

      {/* Crime heatmap overlay */}
      {showHeatmap && (
        <>
          <div className="absolute top-[40%] left-[35%] w-[120px] h-[120px] rounded-full bg-red-500/40 blur-2xl" />
          <div className="absolute top-[45%] left-[40%] w-[80px] h-[80px] rounded-full bg-red-500/50 blur-xl" />
          <div className="absolute top-[50%] left-[42%] w-[50px] h-[50px] rounded-full bg-red-600/60 blur-lg" />
          <div className="absolute top-[15%] left-[60%] w-[90px] h-[90px] rounded-full bg-orange-400/30 blur-2xl" />
          <div className="absolute bottom-[15%] left-[15%] w-[70px] h-[70px] rounded-full bg-yellow-400/25 blur-xl" />
        </>
      )}

      {/* Safe zones */}
      {showSafeZones && (
        <>
          <div className="absolute top-[18%] left-[12%] w-[100px] h-[100px] rounded-full bg-green-500/20 border-2 border-green-500/40 flex items-center justify-center">
            <Shield className="h-5 w-5 text-green-600" fill="currentColor" />
          </div>
          <div className="absolute bottom-[22%] right-[12%] w-[80px] h-[80px] rounded-full bg-green-500/20 border-2 border-green-500/40 flex items-center justify-center">
            <Shield className="h-4 w-4 text-green-600" fill="currentColor" />
          </div>
        </>
      )}

      {/* Route line */}
      {showRoute && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none">
          <defs>
            <pattern id="route-dash" patternUnits="userSpaceOnUse" width="12" height="2">
              <rect width="8" height="2" fill="#5E5CE6" />
            </pattern>
          </defs>
          <path
            d="M 50 280 Q 120 200 180 220 T 300 120 Q 340 80 320 60"
            fill="none"
            stroke="#5E5CE6"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="2 0"
          />
          <path
            d="M 50 280 Q 120 200 180 220 T 300 120 Q 340 80 320 60"
            fill="none"
            stroke="#fff"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="6 6"
          />
        </svg>
      )}

      {/* User location pin */}
      {showUserPin && (
        <div className="absolute bottom-[35%] left-[15%] -translate-x-1/2 translate-y-1/2">
          <div className="relative">
            <div className="absolute inset-0 w-12 h-12 rounded-full bg-blue-500/30 animate-pulse-ring -translate-x-1/4 -translate-y-1/4" />
            <div className="w-5 h-5 rounded-full bg-[#5E5CE6] border-[3px] border-white shadow-lg" />
          </div>
        </div>
      )}

      {/* Destination pin */}
      {showDestPin && (
        <div className="absolute top-[15%] right-[22%] -translate-x-1/2">
          <div className="relative flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center shadow-lg border-2 border-white">
              <MapPin className="h-4 w-4 text-white" fill="currentColor" />
            </div>
            <div className="w-1 h-2 bg-red-500 -mt-0.5" />
          </div>
        </div>
      )}

      {/* Police pins */}
      {showPolicePins && (
        <>
          <div className="absolute top-[22%] left-[30%] w-7 h-7 rounded-full bg-[#5E5CE6] flex items-center justify-center shadow-md border-2 border-white text-xs">
            🚔
          </div>
          <div className="absolute top-[55%] right-[28%] w-7 h-7 rounded-full bg-[#5E5CE6] flex items-center justify-center shadow-md border-2 border-white text-xs">
            🏥
          </div>
          <div className="absolute bottom-[25%] left-[45%] w-7 h-7 rounded-full bg-[#34C759] flex items-center justify-center shadow-md border-2 border-white text-xs">
            🛡️
          </div>
        </>
      )}

      {/* Sharing dots (live location) */}
      {sharingDots && (
        <>
          <div className="absolute top-[30%] left-[40%]">
            <div className="relative">
              <div className="absolute inset-0 w-8 h-8 rounded-full bg-purple-500/30 animate-ping" />
              <div className="w-7 h-7 rounded-full bg-purple-500 border-2 border-white shadow-md flex items-center justify-center text-xs">
                👩
              </div>
            </div>
          </div>
          <div className="absolute bottom-[40%] right-[35%]">
            <div className="relative">
              <div className="absolute inset-0 w-8 h-8 rounded-full bg-green-500/30 animate-ping" />
              <div className="w-7 h-7 rounded-full bg-green-500 border-2 border-white shadow-md flex items-center justify-center text-xs">
                👩
              </div>
            </div>
          </div>
        </>
      )}

      {/* Map controls */}
      <div className="absolute right-3 top-3 flex flex-col gap-2">
        <button className="w-9 h-9 rounded-xl glass shadow-md flex items-center justify-center hover:bg-white/90 transition">
          <span className="text-base">＋</span>
        </button>
        <button className="w-9 h-9 rounded-xl glass shadow-md flex items-center justify-center hover:bg-white/90 transition">
          <span className="text-base">－</span>
        </button>
        <button className="w-9 h-9 rounded-xl glass shadow-md flex items-center justify-center hover:bg-white/90 transition">
          <Navigation className="h-4 w-4 text-[#5E5CE6]" />
        </button>
      </div>

      {/* Crime risk badge */}
      {variant === "crime" && (
        <div className="absolute top-3 left-3 px-3 py-1.5 rounded-full bg-red-500 text-white text-xs font-semibold shadow-md flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
          High Risk Area
        </div>
      )}

      {children}
    </div>
  );
}
