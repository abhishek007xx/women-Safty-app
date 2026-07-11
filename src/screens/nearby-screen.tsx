"use client";

import { Star, Clock, MapPin, Phone, Navigation, Shield, Cross, Heart } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { ScreenHeader } from "@/components/app/screen-header";
import { MapView } from "@/components/app/map-view";

const placesData = {
  police: [
    { id: "1", name: "Connaught Place Police Station", distance: "0.3 km", address: "Block A, CP, New Delhi", open: true, rating: 4.5 },
    { id: "2", name: "Parliament Street Police Station", distance: "0.7 km", address: "Sansad Marg, New Delhi", open: true, rating: 4.2 },
    { id: "3", name: "Barakhamba Road Outpost", distance: "0.9 km", address: "Barakhamba Rd, New Delhi", open: true, rating: 4.0 },
    { id: "4", name: "Janpath Police Booth", distance: "1.2 km", address: "Janpath, New Delhi", open: false, rating: 3.8 },
  ],
  hospital: [
    { id: "1", name: "Dr. Ram Manohar Lohia Hospital", distance: "0.8 km", address: "Baba Kharak Singh Marg", open: true, rating: 4.6 },
    { id: "2", name: "Lady Hardinge Medical College", distance: "1.1 km", address: "Connaught Place, New Delhi", open: true, rating: 4.4 },
    { id: "3", name: "Sir Ganga Ram Hospital", distance: "2.3 km", address: "Rajinder Nagar, New Delhi", open: true, rating: 4.7 },
    { id: "4", name: "AIIMS Emergency", distance: "3.1 km", address: "Ansari Nagar, New Delhi", open: true, rating: 4.8 },
  ],
  help: [
    { id: "1", name: "Women Helpline 181 Center", distance: "0.5 km", address: "Sansad Marg, New Delhi", open: true, rating: 4.3 },
    { id: "2", name: "NCW Help Desk", distance: "1.4 km", address: "Deen Dayal Upadhyaya Marg", open: true, rating: 4.1 },
    { id: "3", name: "Shakti Crisis Center", distance: "1.8 km", address: "Barakhamba Road, New Delhi", open: true, rating: 4.5 },
    { id: "4", name: "Sakhi One Stop Center", distance: "2.0 km", address: "Janpath, New Delhi", open: false, rating: 4.2 },
  ],
};

const filterConfig = [
  { id: "police" as const, label: "Police", icon: Shield, color: "#5E5CE6" },
  { id: "hospital" as const, label: "Hospitals", icon: Cross, color: "#FF3B30" },
  { id: "help" as const, label: "Help Centers", icon: Heart, color: "#AF52DE" },
];

export function NearbyScreen() {
  const nearbyFilter = useAppStore((s) => s.nearbyFilter);
  const setNearbyFilter = useAppStore((s) => s.setNearbyFilter);

  const places = placesData[nearbyFilter];
  const currentFilter = filterConfig.find((f) => f.id === nearbyFilter)!;

  return (
    <div className="flex-1 flex flex-col bg-muted/30 overflow-hidden">
      <ScreenHeader title="Nearby Safe Places" />

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {/* Map */}
        <div className="px-5 pt-3 pb-3">
          <div className="relative h-44 rounded-3xl overflow-hidden shadow-sm">
            <MapView variant="nearby" showPolicePins showUserPin className="w-full h-full" />
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="px-5 pb-3">
          <div className="flex gap-2">
            {filterConfig.map((filter) => (
              <button
                key={filter.id}
                onClick={() => setNearbyFilter(filter.id)}
                className={`flex-1 h-11 rounded-2xl flex items-center justify-center gap-1.5 text-xs font-semibold transition active:scale-95 ${
                  nearbyFilter === filter.id
                    ? "text-white shadow-md"
                    : "bg-white border border-border text-foreground"
                }`}
                style={nearbyFilter === filter.id ? { backgroundColor: filter.color, boxShadow: `0 4px 12px ${filter.color}30` } : {}}
              >
                <filter.icon className="h-4 w-4" />
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results Count */}
        <div className="px-5 pb-2">
          <p className="text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">{places.length}</span> {currentFilter.label.toLowerCase()} found near you
          </p>
        </div>

        {/* Places List */}
        <div className="px-5 pb-5 space-y-2.5">
          {places.map((place) => (
            <div key={place.id} className="bg-white rounded-2xl p-3.5 border border-border/50">
              <div className="flex items-start gap-3">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${currentFilter.color}15` }}
                >
                  <currentFilter.icon className="h-5 w-5" style={{ color: currentFilter.color }} fill="currentColor" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-foreground leading-tight">{place.name}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center gap-0.5">
                      <Star className="h-3 w-3 text-[#FF9500]" fill="currentColor" />
                      <span className="text-xs font-medium text-foreground">{place.rating}</span>
                    </div>
                    <span className="text-muted-foreground/40">·</span>
                    <span className="text-xs text-muted-foreground">{place.distance}</span>
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <MapPin className="h-3 w-3 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground truncate">{place.address}</p>
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <span className={`text-xs font-medium ${place.open ? "text-[#34C759]" : "text-[#FF3B30]"}`}>
                      {place.open ? "Open 24/7" : "Closed"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <button className="flex-1 h-9 rounded-xl bg-muted/60 text-foreground text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-muted transition">
                  <Phone className="h-3.5 w-3.5" />
                  Call
                </button>
                <button
                  className="flex-1 h-9 rounded-xl text-white text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition"
                  style={{ backgroundColor: currentFilter.color }}
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Directions
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
