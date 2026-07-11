"use client";

import { useState, useEffect } from "react";
import { Phone, MessageSquare, Video, X, Send, AlertTriangle, MapPin } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { getCurrentPosition } from "@/lib/config";

export function SosScreen() {
  const cancelSOS = useAppStore((s) => s.cancelSOS);
  const emergencyContacts = useAppStore((s) => s.emergencyContacts);
  const userLocation = useAppStore((s) => s.userLocation);
  const setUserLocation = useAppStore((s) => s.setUserLocation);
  const [countdown, setCountdown] = useState(5);
  const [sosLocation, setSosLocation] = useState<{ lat: number; lng: number } | null>(userLocation);

  const activated = countdown === 0;

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Get real GPS location when SOS activates
  useEffect(() => {
    if (activated) {
      getCurrentPosition().then((pos) => {
        if (pos) {
          const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setSosLocation(loc);
          setUserLocation(loc);
        }
      });
    }
  }, [activated, setUserLocation]);

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-b from-[#FF3B30] via-[#E0352B] to-[#C72A22] text-white overflow-y-auto no-scrollbar">
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <button
          onClick={cancelSOS}
          className="w-9 h-9 rounded-full bg-white/15 backdrop-blur flex items-center justify-center"
        >
          <X className="h-5 w-5 text-white" />
        </button>
        <span className="text-sm font-semibold uppercase tracking-wide">Emergency SOS</span>
        <div className="w-9" />
      </div>

      {!activated ? (
        /* Countdown state */
        <div className="flex-1 flex flex-col items-center justify-center px-6">
          <p className="text-base font-medium text-white/90 mb-6">Sending alert in</p>
          <div className="relative w-44 h-44 mb-8">
            <div className="absolute inset-0 rounded-full bg-white/10 animate-pulse-ring" />
            <div className="absolute inset-2 rounded-full bg-white/10 animate-pulse-ring" style={{ animationDelay: "0.5s" }} />
            <div className="relative w-full h-full rounded-full bg-white/15 backdrop-blur-md border-4 border-white/30 flex flex-col items-center justify-center shadow-2xl">
              <span className="text-7xl font-bold leading-none">{countdown}</span>
              <span className="text-xs uppercase tracking-widest mt-2 opacity-80">seconds</span>
            </div>
          </div>
          <p className="text-sm text-white/80 text-center max-w-[260px] mb-6">
            Your live location will be shared with emergency contacts
          </p>
          <button
            onClick={cancelSOS}
            className="w-full max-w-[300px] h-13 py-3.5 rounded-2xl bg-white text-[#FF3B30] font-bold text-base shadow-lg active:scale-[0.98] transition"
          >
            Cancel SOS
          </button>
        </div>
      ) : (
        /* Activated state */
        <div className="flex-1 flex flex-col px-5 pb-5 overflow-y-auto no-scrollbar">
          {/* Alert Status */}
          <div className="flex flex-col items-center mt-4 mb-6">
            <div className="relative w-24 h-24 mb-4">
              <div className="absolute inset-0 rounded-full bg-white/20 animate-pulse-ring" />
              <div className="relative w-full h-full rounded-full bg-white/15 backdrop-blur border-4 border-white/40 flex items-center justify-center">
                <AlertTriangle className="h-10 w-10 text-white" fill="currentColor" />
              </div>
            </div>
            <h1 className="text-2xl font-bold">SOS Activated</h1>
            <p className="text-sm text-white/80 mt-1">Emergency alert sent successfully</p>
          </div>

          {/* Location Card */}
          <div className="rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 p-4 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="h-4 w-4 text-white" />
              <span className="text-xs font-semibold uppercase tracking-wide opacity-90">Live Location</span>
            </div>
            <p className="text-sm font-semibold">
              {sosLocation ? `${sosLocation.lat.toFixed(4)}° N, ${sosLocation.lng.toFixed(4)}° E` : "Fetching location..."}
            </p>
            <p className="text-xs opacity-80 mt-0.5 font-mono">
              {sosLocation ? `Lat: ${sosLocation.lat}, Lng: ${sosLocation.lng}` : "Locating..."}
            </p>
            <div className="flex items-center gap-1.5 mt-2">
              <span className="w-2 h-2 rounded-full bg-green-300 animate-pulse" />
              <span className="text-xs opacity-90">Sharing in real-time</span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-3 gap-2.5 mb-4">
            <a href="tel:112" className="flex flex-col items-center gap-1.5 p-3.5 rounded-2xl bg-white/15 backdrop-blur border border-white/20 hover:bg-white/25 transition active:scale-95">
              <Phone className="h-6 w-6 text-white" />
              <span className="text-xs font-semibold">Call 112</span>
            </a>
            <button className="flex flex-col items-center gap-1.5 p-3.5 rounded-2xl bg-white/15 backdrop-blur border border-white/20 hover:bg-white/25 transition active:scale-95">
              <MessageSquare className="h-6 w-6 text-white" />
              <span className="text-xs font-semibold">Fake Call</span>
            </button>
            <button className="flex flex-col items-center gap-1.5 p-3.5 rounded-2xl bg-white/15 backdrop-blur border border-white/20 hover:bg-white/25 transition active:scale-95">
              <Video className="h-6 w-6 text-white" />
              <span className="text-xs font-semibold">Record</span>
            </button>
          </div>

          {/* Contacts Notified */}
          <div className="rounded-2xl bg-white/15 backdrop-blur border border-white/20 p-4 mb-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">Emergency Contacts</h3>
              <span className="text-xs opacity-80">{emergencyContacts.length} notified</span>
            </div>
            <div className="space-y-2.5">
              {emergencyContacts.map((contact) => (
                <div key={contact.id} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-white/25 flex items-center justify-center text-sm font-bold">
                    {contact.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{contact.name}</p>
                    <p className="text-xs opacity-80 truncate">{contact.phone}</p>
                  </div>
                  <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-green-400/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-300" />
                    <span className="text-[10px] font-semibold">Sent</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Share Link */}
          <div className="rounded-2xl bg-white/15 backdrop-blur border border-white/20 p-4 mb-4">
            <label className="text-xs font-semibold uppercase tracking-wide opacity-90 mb-2 block">Live Tracking Link</label>
            <div className="flex gap-2">
              <input
                readOnly
                value="safeher.app/track/Ax7mK9"
                className="flex-1 px-3 py-2.5 rounded-xl bg-white/10 border border-white/20 text-sm font-mono text-white placeholder:text-white/60 focus:outline-none"
              />
              <button className="px-3.5 rounded-xl bg-white text-[#FF3B30] font-semibold text-sm active:scale-95 transition">
                Copy
              </button>
            </div>
          </div>

          {/* Cancel */}
          <button
            onClick={cancelSOS}
            className="w-full h-13 py-3.5 rounded-2xl bg-white text-[#FF3B30] font-bold text-base shadow-lg active:scale-[0.98] transition flex items-center justify-center gap-2"
          >
            <Send className="h-5 w-5" />
            I&apos;m Safe — Cancel SOS
          </button>
        </div>
      )}
    </div>
  );
}
