"use client";

import { Users, Share2, MapPin, Clock, Loader2, Copy, Check } from "lucide-react";
import { useState } from "react";
import { useAppStore } from "@/store/app-store";
import { ScreenHeader } from "@/components/app/screen-header";
import { MapboxMap, createEmojiMarker } from "@/components/app/mapbox-map";

export function LiveLocationScreen() {
  const emergencyContacts = useAppStore((s) => s.emergencyContacts);
  const sharingContacts = useAppStore((s) => s.sharingContacts);
  const toggleSharing = useAppStore((s) => s.toggleSharing);
  const showScreen = useAppStore((s) => s.showScreen);
  const userLocation = useAppStore((s) => s.userLocation);
  const [copied, setCopied] = useState(false);

  const trackingLink = userLocation
    ? `safeher.app/track/${Date.now().toString(36).toUpperCase()}`
    : "safeher.app/track/active";

  const handleCopy = () => {
    navigator.clipboard?.writeText(`https://${trackingLink}`).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const mapMarkers = userLocation
    ? [
        { lng: userLocation.lng, lat: userLocation.lat, color: "#5E5CE6" },
        // Simulated shared contacts nearby
        { lng: userLocation.lng + 0.005, lat: userLocation.lat + 0.003, element: createEmojiMarker("👩", 24) },
        { lng: userLocation.lng - 0.004, lat: userLocation.lat - 0.002, element: createEmojiMarker("👩", 24) },
      ]
    : [];

  return (
    <div className="flex-1 flex flex-col bg-muted/30 overflow-hidden">
      <ScreenHeader title="Live Location" />

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {/* Map */}
        <div className="px-5 pt-3 pb-4">
          <div className="relative h-52 rounded-3xl overflow-hidden shadow-sm bg-muted">
            {userLocation ? (
              <MapboxMap
                center={userLocation}
                zoom={14}
                markers={mapMarkers}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-[#5E5CE6]" />
              </div>
            )}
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
                  <p className="text-xs opacity-90">Started just now</p>
                </div>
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
        {userLocation && (
          <div className="px-5 pb-4">
            <div className="rounded-2xl bg-white p-4 border border-border/50 flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#5E5CE6]/10 flex items-center justify-center shrink-0">
                <MapPin className="h-5 w-5 text-[#5E5CE6]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground">Your Live Location</p>
                <p className="text-xs text-muted-foreground font-mono">
                  {userLocation.lat.toFixed(5)}, {userLocation.lng.toFixed(5)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-[#34C759]">Active</p>
                <p className="text-[10px] text-muted-foreground">Real-time</p>
              </div>
            </div>
          </div>
        )}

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
                value={trackingLink}
                className="flex-1 px-3 py-2.5 rounded-xl bg-muted/50 border border-border text-sm font-mono focus:outline-none"
              />
              <button
                onClick={handleCopy}
                className="px-4 rounded-xl bg-[#5E5CE6] text-white text-sm font-semibold active:scale-95 transition flex items-center gap-1.5"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied" : "Copy"}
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
