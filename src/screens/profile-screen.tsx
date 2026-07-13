"use client";

import { User, Phone, Mail, Users, Bell, Shield, Settings, LogOut, ChevronRight, Edit3, Sparkles, MapPin, HelpCircle } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { ScreenHeader } from "@/components/app/screen-header";

export function ProfileScreen() {
  const user = useAppStore((s) => s.user);
  const emergencyContacts = useAppStore((s) => s.emergencyContacts);
  const logout = useAppStore((s) => s.logout);
  const showScreen = useAppStore((s) => s.showScreen);

  const menuItems = [
    { icon: Bell, label: "Notifications", desc: "Manage alerts", color: "#FF9500", action: () => {} },
    { icon: Shield, label: "Safety Settings", desc: "SOS & tracking", color: "#34C759", action: () => {} },
    { icon: Sparkles, label: "AI Assistant", desc: "Your safety buddy", color: "#5E5CE6", action: () => showScreen("assistant") },
    { icon: MapPin, label: "Saved Places", desc: "Home, work & more", color: "#AF52DE", action: () => {} },
    { icon: Settings, label: "App Settings", desc: "Theme & language", color: "#6B7280", action: () => {} },
    { icon: HelpCircle, label: "Help & Support", desc: "FAQ & contact", color: "#5E5CE6", action: () => {} },
  ];

  return (
    <div className="flex-1 flex flex-col bg-muted/30 overflow-hidden">
      <ScreenHeader title="Profile" rightAction={
        <button className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted transition">
          <Edit3 className="h-4.5 w-4.5 text-[#5E5CE6]" />
        </button>
      } />

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {/* User Card */}
        <div className="px-5 pt-4 pb-5">
          <div className="rounded-3xl bg-gradient-to-br from-[#5E5CE6] to-[#AF52DE] p-5 text-white shadow-lg shadow-[#5E5CE6]/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/3" />
            <div className="relative flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur border-2 border-white/30 flex items-center justify-center text-2xl font-bold">
                {(user?.name?.[0] || "U").toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold">{user?.name || "User"}</h2>
                <p className="text-xs opacity-90 flex items-center gap-1 mt-0.5">
                  <Mail className="h-3 w-3" />
                  {user?.email || "user@example.com"}
                </p>
                <p className="text-xs opacity-90 flex items-center gap-1 mt-0.5">
                  <Phone className="h-3 w-3" />
                  {user?.phone || "+91 98765 43210"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Emergency Contacts */}
        <div className="px-5 pb-5">
          <div className="flex items-center justify-between mb-2 px-1">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
              <Users className="h-4 w-4 text-[#FF3B30]" />
              Emergency Contacts
            </h3>
            <button className="text-xs font-medium text-[#5E5CE6]">Edit</button>
          </div>
          <div className="bg-white rounded-2xl border border-border/50 divide-y divide-border/40">
            {emergencyContacts.map((contact) => (
              <div key={contact.id} className="flex items-center gap-3 p-3.5">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FF3B30] to-[#FF6B5C] text-white text-sm font-semibold flex items-center justify-center shrink-0">
                  {contact.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">{contact.name}</p>
                  <p className="text-xs text-muted-foreground">{contact.relation}</p>
                </div>
                <a
                  href={`tel:${contact.phone}`}
                  className="w-9 h-9 rounded-full bg-[#34C759]/10 flex items-center justify-center active:scale-95 transition"
                >
                  <Phone className="h-4 w-4 text-[#34C759]" />
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Menu Items */}
        <div className="px-5 pb-5">
          <div className="bg-white rounded-2xl border border-border/50 divide-y divide-border/40 overflow-hidden">
            {menuItems.map((item, i) => (
              <button
                key={i}
                onClick={item.action}
                className="w-full flex items-center gap-3 p-3.5 hover:bg-muted/50 transition text-left active:bg-muted"
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${item.color}15` }}
                >
                  <item.icon className="h-4.5 w-4.5" style={{ color: item.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            ))}
          </div>
        </div>

        {/* App Version */}
        <div className="px-5 pb-3 text-center">
          <p className="text-xs text-muted-foreground">WayGuard v1.0.0</p>
          <p className="text-[10px] text-muted-foreground/70 mt-0.5">Your safety, our priority</p>
        </div>

        {/* Logout */}
        <div className="px-5 pb-5">
          <button
            onClick={logout}
            className="w-full p-3.5 rounded-2xl bg-white border border-[#FF3B30]/20 flex items-center justify-center gap-2 text-[#FF3B30] font-semibold text-sm hover:bg-[#FF3B30]/5 transition active:scale-[0.98]"
          >
            <LogOut className="h-4.5 w-4.5" />
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
}
