import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Linking,
} from "react-native";
import {
  User,
  Phone,
  Mail,
  Users,
  Bell,
  Shield,
  Settings,
  LogOut,
  ChevronRight,
  Edit3,
  Sparkles,
  MapPin,
  HelpCircle,
  type LucideIcon,
} from "lucide-react-native";
import { useAppStore } from "@/store/app-store";
import { ScreenHeader } from "@/components/ScreenHeader";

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

interface MenuItem {
  icon: LucideIcon;
  label: string;
  desc: string;
  color: string;
  action: () => void;
}

export function ProfileScreen() {
  const user = useAppStore((s) => s.user);
  const emergencyContacts = useAppStore((s) => s.emergencyContacts);
  const logout = useAppStore((s) => s.logout);
  const showScreen = useAppStore((s) => s.showScreen);

  const menuItems: MenuItem[] = [
    {
      icon: Bell,
      label: "Notifications",
      desc: "Manage alerts",
      color: COLORS.orange,
      action: () => {},
    },
    {
      icon: Shield,
      label: "Safety Settings",
      desc: "SOS & tracking",
      color: COLORS.green,
      action: () => {},
    },
    {
      icon: Sparkles,
      label: "AI Assistant",
      desc: "Your safety buddy",
      color: COLORS.primary,
      action: () => showScreen("assistant"),
    },
    {
      icon: MapPin,
      label: "Saved Places",
      desc: "Home, work & more",
      color: COLORS.purple,
      action: () => {},
    },
    {
      icon: Settings,
      label: "App Settings",
      desc: "Theme & language",
      color: "#6B7280",
      action: () => {},
    },
    {
      icon: HelpCircle,
      label: "Help & Support",
      desc: "FAQ & contact",
      color: COLORS.primary,
      action: () => {},
    },
  ];

  const callContact = (phone: string) => {
    const cleaned = phone.replace(/\s+/g, "");
    Linking.openURL(`tel:${cleaned}`).catch(() => {});
  };

  const userInitial = (user?.name?.[0] || "U").toUpperCase();
  const userName = user?.name || "User";
  const userEmail = user?.email || "user@example.com";
  const userPhone = user?.phone || "+91 98765 43210";

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Profile"
        rightAction={
          <TouchableOpacity
            style={styles.editBtn}
            activeOpacity={0.6}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Edit3 color={COLORS.primary} size={18} />
          </TouchableOpacity>
        }
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* User card */}
        <View style={styles.section}>
          <View style={styles.userCard}>
            <View style={styles.userCardCircle1} />
            <View style={styles.userCardCircle2} />
            <View style={styles.userCardContent}>
              <View style={styles.userAvatar}>
                <Text style={styles.userAvatarText}>{userInitial}</Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName} numberOfLines={1}>
                  {userName}
                </Text>
                <View style={styles.contactLine}>
                  <Mail color="#FFFFFF" size={12} />
                  <Text style={styles.contactLineText} numberOfLines={1}>
                    {userEmail}
                  </Text>
                </View>
                <View style={styles.contactLine}>
                  <Phone color="#FFFFFF" size={12} />
                  <Text style={styles.contactLineText} numberOfLines={1}>
                    {userPhone}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Emergency contacts */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <Users color={COLORS.red} size={16} />
              <Text style={styles.sectionTitle}>Emergency Contacts</Text>
            </View>
            <TouchableOpacity activeOpacity={0.6}>
              <Text style={styles.editLink}>Edit</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.contactsCard}>
            {emergencyContacts.map((contact, index) => (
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
                    {contact.relation}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.callBtn}
                  onPress={() => callContact(contact.phone)}
                  activeOpacity={0.85}
                >
                  <Phone color={COLORS.green} size={16} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        {/* Menu items */}
        <View style={styles.section}>
          <View style={styles.menuCard}>
            {menuItems.map((item, i) => {
              const Icon = item.icon;
              return (
                <TouchableOpacity
                  key={i}
                  style={[
                    styles.menuItem,
                    i > 0 ? styles.menuItemBorder : null,
                  ]}
                  onPress={item.action}
                  activeOpacity={0.6}
                >
                  <View
                    style={[
                      styles.menuIcon,
                      { backgroundColor: `${item.color}1A` },
                    ]}
                  >
                    <Icon color={item.color} size={18} />
                  </View>
                  <View style={styles.menuBody}>
                    <Text style={styles.menuLabel}>{item.label}</Text>
                    <Text style={styles.menuDesc}>{item.desc}</Text>
                  </View>
                  <ChevronRight color={COLORS.muted} size={16} />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* App version */}
        <View style={styles.versionWrap}>
          <Text style={styles.versionText}>SafeHer v1.0.0</Text>
          <Text style={styles.versionSub}>Your safety, our priority</Text>
        </View>

        {/* Logout */}
        <View style={styles.logoutWrap}>
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={logout}
            activeOpacity={0.85}
          >
            <LogOut color={COLORS.red} size={18} />
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>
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
  // Edit button (header right action)
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  // Section
  section: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  // User card
  userCard: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: COLORS.primary,
    position: "relative",
    overflow: "hidden",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  userCardCircle1: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 128,
    height: 128,
    borderRadius: 64,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    transform: [{ translateX: 40 }, { translateY: -64 }],
  },
  userCardCircle2: {
    position: "absolute",
    bottom: 0,
    left: 0,
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    transform: [{ translateX: -32 }, { translateY: 48 }],
  },
  userCardContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  userAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  userAvatarText: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "700",
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  contactLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  contactLineText: {
    color: "rgba(255, 255, 255, 0.9)",
    fontSize: 12,
    flex: 1,
  },
  // Section header
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  sectionHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
  },
  editLink: {
    fontSize: 12,
    fontWeight: "500",
    color: COLORS.primary,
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
    gap: 12,
  },
  contactRowBorder: {
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.05)",
  },
  contactAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.red,
    alignItems: "center",
    justifyContent: "center",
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
  callBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(52, 199, 89, 0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  // Menu card
  menuCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  menuItemBorder: {
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.05)",
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  menuBody: {
    flex: 1,
  },
  menuLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
  },
  menuDesc: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 2,
  },
  // Version
  versionWrap: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  versionText: {
    fontSize: 12,
    color: COLORS.muted,
  },
  versionSub: {
    fontSize: 10,
    color: "rgba(113, 113, 122, 0.7)",
    marginTop: 2,
  },
  // Logout
  logoutWrap: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
    borderRadius: 16,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: "rgba(255, 59, 48, 0.2)",
  },
  logoutText: {
    color: COLORS.red,
    fontSize: 14,
    fontWeight: "600",
  },
});
