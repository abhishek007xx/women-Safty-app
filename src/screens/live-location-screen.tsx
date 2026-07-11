"use client";

import { Users, Share2, Square, MapPin, Clock } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { ScreenHeader } from "@/components/app/screen-header";
import { MapView } from "@/components/app/map-view";

export function LiveLocationScreen() {
  const emergencyContacts = useAppStore((s) => s.emergencyContacts);
  const sharingContacts = useAppStore((s) => s.sharingContacts);
  const toggleSharing = useAppStore((s) => s.toggleSharing);
  const showScreen = useAppStore((s) => s.showScreen);

  return (
    <div className="flex-1 flex flex-col bg-muted/30 overflow-hidden">
      <ScreenHeader title="Live Location" />

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {/* Map */}
        <div className="px-5 pt-3 pb-4">
          <div className="relative h-52 rounded-3xl overflow-hidden shadow-sm">
            <MapView variant="live" showUserPin sharingDots className="w-full h-full" />
            {/* Live badge */}
            <div className="absolute top-3 left-3 px-3 py-1.5 rounded-full bg-red-500 text-white text-xs font-semibold shadow-md flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              LIVE
            </div>
          </div>
        </div>

        {/* Sharing Status */}
        <div className="px-5 pb-4">
          <div className="rounded-3xl bg-gradient-to-br from-[#5E5CE6] to-[#AF52DE] p-4 text-white shadow-lg shadow-[#5E5CE6]/20">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                  <Share2 className="h-4.5 w-4.5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-bold">Sharing with {sharingContacts.length} people</p>
                  <p className="text-xs opacity-90">Started 12 min ago</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold">12:34</p>
                <p className="text-[10px] opacity-80">elapsed</p>
              </div>
            </div>
            <button
              onClick={() => showScreen("home")}
              className="w-full h-10 rounded-xl bg-white/20 backdrop-blur text-white text-sm font-bold hover:bg-white/30 transition active:scale-[0.98]"
            >
              Stop Sharing
            </button>
          </div>
        </div>

        {/* Current Location */}
        <div className="px-5 pb-4">
          <div className="rounded-2xl bg-white p-4 border border-border/50 flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#5E5CE6]/10 flex items-center justify-center shrink-0">
              <MapPin className="h-5 w-5 text-[#5E5CE6]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground">Connaught Place</p>
              <p className="text-xs text-muted-foreground">New Delhi, Delhi 110001</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold text-[#34C759]">Moving</p>
              <p className="text-[10px] text-muted-foreground">4 km/h</p>
            </div>
          </div>
        </div>

        {/* Contacts */}
        <div className="px-5 pb-5">
          <div className="flex items-center justify-between mb-2 px-1">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
              <Users className="h-4 w-4 text-[#5E5CE6]" />
              Share Location With
            </h3>
          </div>
          <div className="bg-white rounded-2xl border border-border/50 divide-y divide-border/40">
            {emergencyContacts.map((contact) => {
              const isSharing = sharingContacts.includes(contact.name);
              return (
                <div key={contact.id} className="flex items-center gap-3 p-3.5">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#5E5CE6] to-[#AF52DE] text-white text-sm font-semibold flex items-center justify-center shrink-0">
                    {contact.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{contact.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{contact.relation} · {contact.phone}</p>
                  </div>
                  <button
                    onClick={() => toggleSharing(contact.name)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition active:scale-95 ${
                      isSharing
                        ? "bg-[#34C759] text-white"
                        : "bg-muted text-foreground"
                    }`}
                  >
                    {isSharing ? "Sharing" : "Share"}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Share Link */}
          <div className="mt-4 p-4 rounded-2xl bg-white border border-border/50">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 block">Tracking Link</label>
            <div className="flex gap-2">
              <input
                readOnly
                value="safeher.app/track/Ax7mK9"
                className="flex-1 px-3 py-2.5 rounded-xl bg-muted/50 border border-border text-sm font-mono focus:outline-none"
              />
              <button className="px-4 rounded-xl bg-[#5E5CE6] text-white text-sm font-semibold active:scale-95 transition">
                Copy
              </button>
            </div>
            <p className="text-[10px] text-muted-foreground mt-2 flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Link expires when you stop sharing
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
