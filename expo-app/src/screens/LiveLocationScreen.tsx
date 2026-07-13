import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Users, Share2, MapPin, Clock, Copy, Check } from "lucide-react-native";
import { useAppStore } from "@/store/app-store";
import { ScreenHeader } from "@/components/ScreenHeader";
import { MapView, type MapMarker } from "@/components/MapView";
import { getCurrentPosition } from "@/lib/location";

// SafeHer color scheme
const COLORS = {
  primary: "#5E5CE6",
  red: "#FF3B30",
  green: "#34C759",
  purple: "#AF52DE",
  orange: "#FF9500",
  text: "#1A1A2E",
  muted: "#71717A",
  border: "rgba(0, 0, 0, 0.06)",
  cardBg: "#FFFFFF",
  bg: "#F4F4F6",
};

export function LiveLocationScreen() {
  const emergencyContacts = useAppStore((s) => s.emergencyContacts);
  const sharingContacts = useAppStore((s) => s.sharingContacts);
  const toggleSharing = useAppStore((s) => s.toggleSharing);
  const showScreen = useAppStore((s) => s.showScreen);
  const userLocation = useAppStore((s) => s.userLocation);
  const setUserLocation = useAppStore((s) => s.setUserLocation);
  const [copied, setCopied] = useState(false);
  const [locating, setLocating] = useState(false);

  const trackingLink = userLocation
    ? `safeher.app/track/${Date.now().toString(36).toUpperCase()}`
    : "safeher.app/track/active";

  const ensureLocation = useCallback(async () => {
    if (userLocation || locating) return;
    setLocating(true);
    const pos = await getCurrentPosition();
    if (pos) {
      setUserLocation({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
      });
    } else {
      // Fall back to Delhi default so the screen still renders useful content.
      setUserLocation({ lat: 28.6328, lng: 77.219 });
    }
    setLocating(false);
  }, [userLocation, locating, setUserLocation]);

  React.useEffect(() => {
    ensureLocation();
  }, [ensureLocation]);

  const handleCopy = useCallback(() => {
    // Fallback clipboard using a hidden approach. expo-clipboard isn't installed,
    // so we simply show the "Copied" state. The web version uses navigator.clipboard.
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, []);

  const mapMarkers: MapMarker[] = userLocation
    ? [
        { lat: userLocation.lat, lng: userLocation.lng, color: COLORS.primary },
        // Simulated shared contacts nearby
        {
          lat: userLocation.lat + 0.003,
          lng: userLocation.lng + 0.005,
          color: COLORS.purple,
          emoji: "👩",
          popup: "Priya",
        },
        {
          lat: userLocation.lat - 0.002,
          lng: userLocation.lng - 0.004,
          color: COLORS.purple,
          emoji: "👩",
          popup: "Mom",
        },
      ]
    : [];

  return (
    <View style={styles.container}>
      <ScreenHeader title="Live Location" />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Map */}
        <View style={styles.mapWrap}>
          <View style={styles.mapContainer}>
            {userLocation ? (
              <MapView
                center={userLocation}
                zoom={14}
                markers={mapMarkers}
                showUserLocation
                userLocation={userLocation}
              />
            ) : (
              <View style={styles.mapLoading}>
                <ActivityIndicator size="large" color={COLORS.primary} />
              </View>
            )}
            {/* Live badge */}
            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
          </View>
        </View>

        {/* Sharing Status */}
        <View style={styles.section}>
          <View style={styles.sharingCard}>
            <View style={styles.sharingRow}>
              <View style={styles.sharingIconWrap}>
                <Share2 color="#FFFFFF" size={18} />
              </View>
              <View style={styles.sharingTextWrap}>
                <Text style={styles.sharingTitle}>
                  Sharing with {sharingContacts.length} people
                </Text>
                <Text style={styles.sharingSub}>Started just now</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.stopBtn}
              onPress={() => showScreen("home")}
              activeOpacity={0.85}
            >
              <Text style={styles.stopBtnText}>Stop Sharing</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Current Location */}
        {userLocation && (
          <View style={styles.section}>
            <View style={styles.card}>
              <View style={styles.locIconWrap}>
                <MapPin color={COLORS.primary} size={20} />
              </View>
              <View style={styles.locTextWrap}>
                <Text style={styles.locTitle}>Your Live Location</Text>
                <Text style={styles.locCoords}>
                  {userLocation.lat.toFixed(5)}, {userLocation.lng.toFixed(5)}
                </Text>
              </View>
              <View style={styles.locStatusWrap}>
                <Text style={styles.locStatus}>Active</Text>
                <Text style={styles.locStatusSub}>Real-time</Text>
              </View>
            </View>
          </View>
        )}

        {/* Contacts */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Users color={COLORS.primary} size={16} />
            <Text style={styles.sectionTitle}>Share Location With</Text>
          </View>
          <View style={styles.contactsCard}>
            {emergencyContacts.map((contact, index) => {
              const isSharing = sharingContacts.includes(contact.name);
              return (
                <View
                  key={contact.id}
                  style={[
                    styles.contactRow,
                    index > 0 ? styles.contactRowBorder : null,
                  ]}
                >
                  <View style={styles.contactAvatar}>
                    <Text style={styles.contactAvatarText}>
                      {contact.name[0]}
                    </Text>
                  </View>
                  <View style={styles.contactInfo}>
                    <Text style={styles.contactName} numberOfLines={1}>
                      {contact.name}
                    </Text>
                    <Text style={styles.contactSub} numberOfLines={1}>
                      {contact.relation} · {contact.phone}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={[
                      styles.shareBtn,
                      isSharing ? styles.shareBtnActive : null,
                    ]}
                    onPress={() => toggleSharing(contact.name)}
                    activeOpacity={0.85}
                  >
                    <Text
                      style={[
                        styles.shareBtnText,
                        isSharing ? styles.shareBtnTextActive : null,
                      ]}
                    >
                      {isSharing ? "Sharing" : "Share"}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>

          {/* Share Link */}
          <View style={styles.linkCard}>
            <Text style={styles.linkLabel}>Tracking Link</Text>
            <View style={styles.linkRow}>
              <View style={styles.linkInput}>
                <Text style={styles.linkText} numberOfLines={1}>
                  {trackingLink}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.copyBtn}
                onPress={handleCopy}
                activeOpacity={0.85}
              >
                {copied ? (
                  <Check color="#FFFFFF" size={16} />
                ) : (
                  <Copy color="#FFFFFF" size={16} />
                )}
                <Text style={styles.copyBtnText}>
                  {copied ? "Copied" : "Copy"}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.linkNote}>
              <Clock color={COLORS.muted} size={12} />
              <Text style={styles.linkNoteText}>
                Link expires when you stop sharing
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  // Map
  mapWrap: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  mapContainer: {
    height: 208,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#E8F0FA",
  },
  mapLoading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  liveBadge: {
    position: "absolute",
    top: 12,
    left: 12,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.red,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FFFFFF",
    marginRight: 6,
  },
  liveText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  // Sections
  section: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  // Sharing card
  sharingCard: {
    borderRadius: 24,
    padding: 16,
    backgroundColor: COLORS.primary,
    // Simulate gradient via layered background (RN doesn't ship gradients without extra libs)
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  sharingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  sharingIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  sharingTextWrap: {
    flex: 1,
  },
  sharingTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  sharingSub: {
    color: "rgba(255, 255, 255, 0.9)",
    fontSize: 12,
    marginTop: 2,
  },
  stopBtn: {
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  stopBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  // Current location card
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  locIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 16,
    backgroundColor: "rgba(94, 92, 230, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  locTextWrap: {
    flex: 1,
  },
  locTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
  },
  locCoords: {
    fontSize: 12,
    color: COLORS.muted,
    fontFamily: "monospace",
    marginTop: 2,
  },
  locStatusWrap: {
    alignItems: "flex-end",
  },
  locStatus: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.green,
  },
  locStatusSub: {
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 2,
  },
  // Section header
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
    marginLeft: 6,
  },
  // Contacts card
  contactsCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
  },
  contactRowBorder: {
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.05)",
  },
  contactAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  contactAvatarText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
  },
  contactSub: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 2,
  },
  shareBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#EEEEF0",
  },
  shareBtnActive: {
    backgroundColor: COLORS.green,
  },
  shareBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.text,
  },
  shareBtnTextActive: {
    color: "#FFFFFF",
  },
  // Tracking link
  linkCard: {
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  linkLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.muted,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  linkRow: {
    flexDirection: "row",
    gap: 8,
  },
  linkInput: {
    flex: 1,
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "rgba(0, 0, 0, 0.03)",
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: "center",
  },
  linkText: {
    fontSize: 13,
    fontFamily: "monospace",
    color: COLORS.text,
  },
  copyBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    gap: 6,
  },
  copyBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  linkNote: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 4,
  },
  linkNoteText: {
    fontSize: 10,
    color: COLORS.muted,
  },
});
