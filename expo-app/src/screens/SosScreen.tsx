import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  StyleSheet,
  Animated,
  Easing,
  Linking,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  X,
  Phone,
  MessageSquare,
  Video,
  Send,
  AlertTriangle,
  MapPin,
} from "lucide-react-native";
import { useAppStore } from "@/store/app-store";
import { getCurrentPosition } from "@/lib/location";

// SafeHer color scheme
// Red: #FF3B30 (primary SOS red), gradient ends at #C72A22
// White text on red. Pulsing rings use Animated opacity loops.

const TRACKING_LINK = "safeher.app/track/Ax7mK9";

export function SosScreen() {
  const cancelSOS = useAppStore((s) => s.cancelSOS);
  const emergencyContacts = useAppStore((s) => s.emergencyContacts);
  const userLocation = useAppStore((s) => s.userLocation);
  const setUserLocation = useAppStore((s) => s.setUserLocation);

  const [countdown, setCountdown] = useState(5);
  const [sosLocation, setSosLocation] = useState<{ lat: number; lng: number } | null>(
    userLocation
  );
  const [copied, setCopied] = useState(false);

  const activated = countdown === 0;

  // Countdown timer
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

  const handleCall112 = () => {
    Linking.openURL("tel:112").catch(() => {});
  };

  const handleCopyLink = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#FF3B30", "#E0352B", "#C72A22"]}
        locations={[0, 0.5, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={cancelSOS}
          style={styles.iconBtn}
          activeOpacity={0.5}
          accessibilityRole="button"
          accessibilityLabel="Close SOS"
        >
          <X color="#FFFFFF" size={20} strokeWidth={2.5} />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>EMERGENCY SOS</Text>
        <View style={styles.iconBtnPlaceholder} />
      </View>

      {!activated ? (
        <CountdownState countdown={countdown} onCancel={cancelSOS} />
      ) : (
        <ActivatedState
          sosLocation={sosLocation}
          emergencyContacts={emergencyContacts}
          copied={copied}
          onCall112={handleCall112}
          onCopyLink={handleCopyLink}
          onCancel={cancelSOS}
        />
      )}
    </View>
  );
}

/* ---------------- Countdown State ---------------- */

function CountdownState({
  countdown,
  onCancel,
}: {
  countdown: number;
  onCancel: () => void;
}) {
  // Two pulse rings, staggered.
  const ring1Ref = useRef(new Animated.Value(0));
  const ring2Ref = useRef(new Animated.Value(0));
  const [scale1, setScale1] = useState(1);
  const [opacity1, setOpacity1] = useState(0.5);
  const [scale2, setScale2] = useState(1);
  const [opacity2, setOpacity2] = useState(0.5);

  useEffect(() => {
    const ring1 = ring1Ref.current;
    const ring2 = ring2Ref.current;
    const loop1 = Animated.loop(
      Animated.sequence([
        Animated.delay(0),
        Animated.timing(ring1, {
          toValue: 1,
          duration: 1400,
          easing: Easing.out(Easing.ease),
          useNativeDriver: false,
        }),
      ])
    );
    const loop2 = Animated.loop(
      Animated.sequence([
        Animated.delay(700),
        Animated.timing(ring2, {
          toValue: 1,
          duration: 1400,
          easing: Easing.out(Easing.ease),
          useNativeDriver: false,
        }),
      ])
    );
    ring1.addListener(({ value }) => {
      setScale1(1 + value * 0.6);
      setOpacity1(0.5 - value * 0.5);
    });
    ring2.addListener(({ value }) => {
      setScale2(1 + value * 0.6);
      setOpacity2(0.5 - value * 0.5);
    });
    loop1.start();
    loop2.start();
    return () => {
      loop1.stop();
      loop2.stop();
      ring1.removeAllListeners();
      ring2.removeAllListeners();
    };
  }, []);

  return (
    <ScrollView
      contentContainerStyle={styles.countdownScroll}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.countdownLabel}>Sending alert in</Text>

      <View style={styles.countdownCircleWrap}>
        <Animated.View
          style={[styles.pulseRing, { transform: [{ scale: scale1 }], opacity: opacity1 }]}
        />
        <Animated.View
          style={[
            styles.pulseRing,
            styles.pulseRingInner,
            { transform: [{ scale: scale2 }], opacity: opacity2 },
          ]}
        />
        <View style={styles.countdownCircle}>
          <Text style={styles.countdownNumber}>{countdown}</Text>
          <Text style={styles.countdownSubtext}>SECONDS</Text>
        </View>
      </View>

      <Text style={styles.countdownInfo}>
        Your live location will be shared with emergency contacts
      </Text>

      <TouchableOpacity
        onPress={onCancel}
        style={styles.cancelBtn}
        activeOpacity={0.9}
        accessibilityRole="button"
        accessibilityLabel="Cancel SOS"
      >
        <Text style={styles.cancelBtnText}>Cancel SOS</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

/* ---------------- Activated State ---------------- */

function ActivatedState({
  sosLocation,
  emergencyContacts,
  copied,
  onCall112,
  onCopyLink,
  onCancel,
}: {
  sosLocation: { lat: number; lng: number } | null;
  emergencyContacts: { id: string; name: string; phone: string; relation: string }[];
  copied: boolean;
  onCall112: () => void;
  onCopyLink: () => void;
  onCancel: () => void;
}) {
  const ringRef = useRef(new Animated.Value(0));
  const [scale, setScale] = useState(1);
  const [opacity, setOpacity] = useState(0.5);

  useEffect(() => {
    const ring = ringRef.current;
    const loop = Animated.loop(
      Animated.timing(ring, {
        toValue: 1,
        duration: 1600,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      })
    );
    ring.addListener(({ value }) => {
      setScale(1 + value * 0.5);
      setOpacity(0.5 - value * 0.5);
    });
    loop.start();
    return () => {
      loop.stop();
      ring.removeAllListeners();
    };
  }, []);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.activatedScroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Alert Status */}
        <View style={styles.alertStatusWrap}>
          <View style={styles.alertCircleWrap}>
            <Animated.View
              style={[styles.pulseRing, { transform: [{ scale }], opacity }]}
            />
            <View style={styles.alertCircle}>
              <AlertTriangle color="#FFFFFF" size={40} strokeWidth={2} fill="#FFFFFF" />
            </View>
          </View>
          <Text style={styles.activatedTitle}>SOS Activated</Text>
          <Text style={styles.activatedSubtitle}>Emergency alert sent successfully</Text>
        </View>

        {/* Location Card */}
        <View style={styles.glassCard}>
          <View style={styles.cardHeaderRow}>
            <MapPin color="#FFFFFF" size={16} strokeWidth={2.5} />
            <Text style={styles.cardHeaderText}>LIVE LOCATION</Text>
          </View>
          <Text style={styles.locationMain}>
            {sosLocation
              ? `${sosLocation.lat.toFixed(4)}° N, ${sosLocation.lng.toFixed(4)}° E`
              : "Fetching location..."}
          </Text>
          <Text style={styles.locationMono}>
            {sosLocation
              ? `Lat: ${sosLocation.lat}, Lng: ${sosLocation.lng}`
              : "Locating..."}
          </Text>
          <View style={styles.sharingRow}>
            <View style={styles.sharingDot} />
            <Text style={styles.sharingText}>Sharing in real-time</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsRow}>
          <TouchableOpacity
            onPress={onCall112}
            style={styles.quickAction}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Call 112"
          >
            <Phone color="#FFFFFF" size={26} strokeWidth={2} />
            <Text style={styles.quickActionText}>Call 112</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickAction}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Fake call"
          >
            <MessageSquare color="#FFFFFF" size={26} strokeWidth={2} />
            <Text style={styles.quickActionText}>Fake Call</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickAction}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Record"
          >
            <Video color="#FFFFFF" size={26} strokeWidth={2} />
            <Text style={styles.quickActionText}>Record</Text>
          </TouchableOpacity>
        </View>

        {/* Emergency Contacts */}
        <View style={styles.glassCard}>
          <View style={styles.contactsHeaderRow}>
            <Text style={styles.contactsTitle}>Emergency Contacts</Text>
            <Text style={styles.contactsCount}>{emergencyContacts.length} notified</Text>
          </View>
          <View style={styles.contactsList}>
            {emergencyContacts.map((contact) => (
              <View key={contact.id} style={styles.contactRow}>
                <View style={styles.contactAvatar}>
                  <Text style={styles.contactAvatarText}>{contact.name[0]}</Text>
                </View>
                <View style={styles.contactInfo}>
                  <Text style={styles.contactName} numberOfLines={1}>
                    {contact.name}
                  </Text>
                  <Text style={styles.contactPhone} numberOfLines={1}>
                    {contact.phone}
                  </Text>
                </View>
                <View style={styles.sentBadge}>
                  <View style={styles.sentDot} />
                  <Text style={styles.sentText}>Sent</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Share Link */}
        <View style={styles.glassCard}>
          <Text style={styles.cardHeaderText}>LIVE TRACKING LINK</Text>
          <View style={styles.linkRow}>
            <View style={styles.linkInputWrap}>
              <TextInput
                value={TRACKING_LINK}
                editable={false}
                style={styles.linkInput}
                accessible
                accessibilityLabel="Live tracking link"
              />
            </View>
            <TouchableOpacity
              onPress={onCopyLink}
              style={styles.copyBtn}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Copy tracking link"
            >
              <Text style={styles.copyBtnText}>{copied ? "Copied" : "Copy"}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Cancel SOS */}
        <TouchableOpacity
          onPress={onCancel}
          style={styles.imSafeBtn}
          activeOpacity={0.9}
          accessibilityRole="button"
          accessibilityLabel="I'm safe, cancel SOS"
        >
          <Send color="#FF3B30" size={20} strokeWidth={2.5} />
          <Text style={styles.imSafeBtnText}>I'm Safe — Cancel SOS</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/* ---------------- Styles ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FF3B30",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  iconBtnPlaceholder: {
    width: 36,
    height: 36,
  },
  topBarTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 1,
    textTransform: "uppercase",
  },

  /* Countdown */
  countdownScroll: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  countdownLabel: {
    fontSize: 16,
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.9)",
    marginBottom: 24,
  },
  countdownCircleWrap: {
    width: 176,
    height: 176,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 32,
  },
  pulseRing: {
    position: "absolute",
    width: 176,
    height: 176,
    borderRadius: 88,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
  },
  pulseRingInner: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(255, 255, 255, 0.22)",
  },
  countdownCircle: {
    width: 176,
    height: 176,
    borderRadius: 88,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderWidth: 4,
    borderColor: "rgba(255, 255, 255, 0.3)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 10,
  },
  countdownNumber: {
    fontSize: 72,
    fontWeight: "800",
    color: "#FFFFFF",
    lineHeight: 80,
  },
  countdownSubtext: {
    fontSize: 11,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.8)",
    letterSpacing: 3,
    marginTop: 4,
  },
  countdownInfo: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.85)",
    textAlign: "center",
    maxWidth: 260,
    marginBottom: 24,
    lineHeight: 20,
  },
  cancelBtn: {
    width: "100%",
    maxWidth: 300,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  cancelBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FF3B30",
  },

  /* Activated */
  activatedScroll: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  alertStatusWrap: {
    alignItems: "center",
    marginTop: 16,
    marginBottom: 24,
  },
  alertCircleWrap: {
    width: 96,
    height: 96,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  alertCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderWidth: 4,
    borderColor: "rgba(255, 255, 255, 0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  activatedTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  activatedSubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
    marginTop: 4,
  },

  /* Glass card */
  glassCard: {
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    padding: 16,
    marginBottom: 16,
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  cardHeaderText: {
    fontSize: 11,
    fontWeight: "700",
    color: "rgba(255, 255, 255, 0.9)",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  locationMain: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  locationMono: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.8)",
    marginTop: 2,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  sharingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  sharingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#86EFAC",
  },
  sharingText: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.9)",
  },

  /* Quick actions */
  quickActionsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  quickAction: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    paddingVertical: 14,
    alignItems: "center",
    gap: 6,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  /* Contacts */
  contactsHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  contactsTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  contactsCount: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.8)",
  },
  contactsList: {
    gap: 10,
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  contactAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  contactAvatarText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  contactInfo: {
    flex: 1,
    minWidth: 0,
  },
  contactName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  contactPhone: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.8)",
    marginTop: 2,
  },
  sentBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: "rgba(74, 222, 128, 0.3)",
  },
  sentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#86EFAC",
  },
  sentText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  /* Share link */
  linkRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  linkInputWrap: {
    flex: 1,
  },
  linkInput: {
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 12,
    fontSize: 13,
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  copyBtn: {
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  copyBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FF3B30",
  },

  /* I'm safe button */
  imSafeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    width: "100%",
    height: 52,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    marginTop: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  imSafeBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FF3B30",
  },
});
