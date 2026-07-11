"use client";

import { useState } from "react";
import { Shield, User, Phone, Users, Plus, Trash2, Check } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { ScreenHeader } from "@/components/app/screen-header";

export function ProfileSetupScreen() {
  const showScreen = useAppStore((s) => s.showScreen);
  const login = useAppStore((s) => s.login);
  const updateContacts = useAppStore((s) => s.updateContacts);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [contacts, setContacts] = useState([
    { id: "1", name: "", phone: "", relation: "" },
    { id: "2", name: "", phone: "", relation: "" },
    { id: "3", name: "", phone: "", relation: "" },
  ]);
  const [saving, setSaving] = useState(false);

  const updateContact = (id: string, field: "name" | "phone" | "relation", value: string) => {
    setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const handleSave = () => {
    setSaving(true);
    const validContacts = contacts.filter((c) => c.name && c.phone);
    updateContacts(validContacts);
    setTimeout(() => {
      login("helloabhi899@gmail.com", name || "Abhi");
      setSaving(false);
    }, 1000);
  };

  return (
    <div className="flex-1 flex flex-col bg-muted/30 overflow-y-auto no-scrollbar">
      <ScreenHeader title="Set Up Profile" onBack={() => showScreen("login")} />

      <div className="flex-1 px-5 py-5 space-y-5">
        {/* Info banner */}
        <div className="flex gap-3 p-4 rounded-2xl bg-[#5E5CE6]/8 border border-[#5E5CE6]/15">
          <Shield className="h-5 w-5 text-[#5E5CE6] shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-foreground">Your safety starts here</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              This information is stored securely and used to protect you in an emergency.
            </p>
          </div>
        </div>

        {/* Personal Info */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wide px-1">Personal Information</h3>
          <div className="bg-white rounded-2xl p-4 space-y-3 border border-border/50">
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground" />
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aaradhya Sharma"
                  className="w-full h-11 pl-10 pr-3 rounded-xl bg-muted/50 border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#5E5CE6]/30 focus:border-[#5E5CE6] transition"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground" />
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98765 43210"
                  type="tel"
                  className="w-full h-11 pl-10 pr-3 rounded-xl bg-muted/50 border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#5E5CE6]/30 focus:border-[#5E5CE6] transition"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Emergency Contacts */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Emergency Contacts</h3>
            <span className="text-xs text-muted-foreground">Up to 3</span>
          </div>
          <p className="text-xs text-muted-foreground -mt-2 px-1">These contacts are instantly notified during SOS.</p>

          <div className="space-y-3">
            {contacts.map((contact, idx) => (
              <div key={contact.id} className="bg-white rounded-2xl p-4 border border-border/50">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 rounded-full bg-[#5E5CE6] text-white text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </div>
                  <span className="text-sm font-semibold text-foreground">Contact {idx + 1}</span>
                </div>
                <div className="space-y-2.5">
                  <input
                    value={contact.name}
                    onChange={(e) => updateContact(contact.id, "name", e.target.value)}
                    placeholder="Contact name"
                    className="w-full h-10 px-3 rounded-xl bg-muted/50 border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#5E5CE6]/30 focus:border-[#5E5CE6] transition"
                  />
                  <input
                    value={contact.phone}
                    onChange={(e) => updateContact(contact.id, "phone", e.target.value)}
                    placeholder="Phone number"
                    type="tel"
                    className="w-full h-10 px-3 rounded-xl bg-muted/50 border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#5E5CE6]/30 focus:border-[#5E5CE6] transition"
                  />
                  <select
                    value={contact.relation}
                    onChange={(e) => updateContact(contact.id, "relation", e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted/50 border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#5E5CE6]/30 focus:border-[#5E5CE6] transition text-muted-foreground"
                  >
                    <option value="">Select relation</option>
                    <option value="Parent">Parent</option>
                    <option value="Spouse">Spouse</option>
                    <option value="Sibling">Sibling</option>
                    <option value="Friend">Friend</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="px-5 py-4 bg-white border-t border-border/50 safe-bottom">
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full h-12 rounded-2xl bg-[#5E5CE6] text-white font-semibold text-[15px] shadow-lg shadow-[#5E5CE6]/30 hover:bg-[#4F4FD6] active:scale-[0.98] transition flex items-center justify-center gap-2 disabled:opacity-70"
        >
          {saving ? (
            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <Check className="h-5 w-5" />
              Save & Continue
            </>
          )}
        </button>
      </div>
    </div>
  );
}
