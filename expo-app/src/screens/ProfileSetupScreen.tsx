import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Modal,
  TouchableWithoutFeedback,
} from "react-native";
import {
  Shield,
  User,
  Phone,
  Check,
  ChevronDown,
} from "lucide-react-native";
import { useAppStore, type EmergencyContact } from "@/store/app-store";
import { ScreenHeader } from "@/components/ScreenHeader";

// SafeHer color scheme
// Primary blue: #5E5CE6 | Red: #FF3B30 | Green: #34C759 | Purple: #AF52DE | Orange: #FF9500
// Dark text: #1A1A2E | Muted gray: #6C757D

const PRIMARY = "#5E5CE6";
const DARK = "#1A1A2E";
const MUTED = "#6C757D";
const BORDER = "#E5E7EB";
const MUTED_BG = "#F4F4F6";
const SCREEN_BG = "#F7F7F9";

const RELATION_OPTIONS = ["Parent", "Spouse", "Sibling", "Friend", "Other"];

/**
 * RelationPicker — a tiny custom dropdown that mimics the web app's
 * `<select>` for picking a contact's relation. Renders as a tappable field
 * that opens a bottom-sheet style modal with the available options.
 */
function RelationPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <TouchableOpacity
        style={styles.picker}
        onPress={() => setOpen(true)}
        activeOpacity={0.6}
        accessibilityRole="button"
        accessibilityLabel="Select relation"
        accessibilityValue={{ text: value || "None" }}
      >
        <Text style={value ? styles.pickerText : styles.pickerPlaceholder}>
          {value || "Select relation"}
        </Text>
        <ChevronDown color={MUTED} size={16} />
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <TouchableWithoutFeedback onPress={() => setOpen(false)}>
          <View style={styles.pickerOverlay}>
            <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
              <View style={styles.pickerSheet}>
                <Text style={styles.pickerSheetTitle}>Select relation</Text>
                {RELATION_OPTIONS.map((opt) => {
                  const selected = value === opt;
                  return (
                    <TouchableOpacity
                      key={opt}
                      style={styles.pickerItem}
                      onPress={() => {
                        onChange(opt);
                        setOpen(false);
                      }}
                      activeOpacity={0.6}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                    >
                      <Text
                        style={[
                          styles.pickerItemText,
                          selected && styles.pickerItemTextSelected,
                        ]}
                      >
                        {opt}
                      </Text>
                      {selected ? (
                        <Check color={PRIMARY} size={18} />
                      ) : null}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
}

/**
 * ProfileSetupScreen — onboarding screen mirroring the web app's
 * profile-setup page.
 *
 * Layout:
 *  - ScreenHeader with "Set Up Profile" title (back goes to login).
 *  - Scrollable body with:
 *      • Info banner (blue tint, Shield icon, "Your safety starts here").
 *      • Personal Information card (full name + phone inputs with icons).
 *      • Emergency Contacts section (3 contact cards, each with name, phone
 *        and a relation dropdown).
 *  - Fixed bottom bar with a "Save & Continue" button.
 *
 * On save, valid contacts (those with both a name and phone) are pushed to
 * the store via `updateContacts`, and `login` is called to authenticate the
 * user — matching the web app's behavior.
 */
export function ProfileSetupScreen() {
  const showScreen = useAppStore((s) => s.showScreen);
  const login = useAppStore((s) => s.login);
  const updateContacts = useAppStore((s) => s.updateContacts);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [contacts, setContacts] = useState<EmergencyContact[]>([
    { id: "1", name: "", phone: "", relation: "" },
    { id: "2", name: "", phone: "", relation: "" },
    { id: "3", name: "", phone: "", relation: "" },
  ]);
  const [saving, setSaving] = useState(false);

  const updateContact = (
    id: string,
    field: "name" | "phone" | "relation",
    value: string
  ) => {
    setContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  const handleSave = () => {
    setSaving(true);
    const validContacts = contacts.filter(
      (c) => c.name.trim().length > 0 && c.phone.trim().length > 0
    );
    updateContacts(validContacts);
    // Simulate a save round-trip then authenticate (matches the web app).
    setTimeout(() => {
      login("helloabhi899@gmail.com", name.trim() || "Abhi");
      setSaving(false);
    }, 1000);
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Set Up Profile" onBack={() => showScreen("login")} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        {/* Info banner */}
        <View style={styles.banner}>
          <Shield color={PRIMARY} size={20} style={styles.bannerIcon} />
          <View style={styles.bannerText}>
            <Text style={styles.bannerTitle}>Your safety starts here</Text>
            <Text style={styles.bannerDesc}>
              This information is stored securely and used to protect you in
              an emergency.
            </Text>
          </View>
        </View>

        {/* Personal Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>PERSONAL INFORMATION</Text>
          <View style={styles.card}>
            {/* Full Name */}
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Full Name</Text>
              <View style={styles.inputWrap}>
                <User color={MUTED} size={18} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  placeholder="e.g. Aaradhya Sharma"
                  placeholderTextColor="rgba(108, 117, 125, 0.55)"
                  autoCapitalize="words"
                  autoComplete="name"
                  textContentType="name"
                  returnKeyType="next"
                />
              </View>
            </View>

            {/* Phone Number */}
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Phone Number</Text>
              <View style={styles.inputWrap}>
                <Phone color={MUTED} size={18} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="98765 43210"
                  placeholderTextColor="rgba(108, 117, 125, 0.55)"
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  textContentType="telephoneNumber"
                  returnKeyType="next"
                />
              </View>
            </View>
          </View>
        </View>

        {/* Emergency Contacts */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>EMERGENCY CONTACTS</Text>
            <Text style={styles.sectionMeta}>Up to 3</Text>
          </View>
          <Text style={styles.sectionDesc}>
            These contacts are instantly notified during SOS.
          </Text>

          <View style={styles.contactsList}>
            {contacts.map((contact, idx) => (
              <View key={contact.id} style={styles.card}>
                <View style={styles.contactHeader}>
                  <View style={styles.contactNumber}>
                    <Text style={styles.contactNumberText}>{idx + 1}</Text>
                  </View>
                  <Text style={styles.contactTitle}>Contact {idx + 1}</Text>
                </View>

                <View style={styles.contactFields}>
                  <TextInput
                    style={styles.contactInput}
                    value={contact.name}
                    onChangeText={(v) => updateContact(contact.id, "name", v)}
                    placeholder="Contact name"
                    placeholderTextColor="rgba(108, 117, 125, 0.55)"
                    autoCapitalize="words"
                    returnKeyType="next"
                  />
                  <TextInput
                    style={styles.contactInput}
                    value={contact.phone}
                    onChangeText={(v) => updateContact(contact.id, "phone", v)}
                    placeholder="Phone number"
                    placeholderTextColor="rgba(108, 117, 125, 0.55)"
                    keyboardType="phone-pad"
                    textContentType="telephoneNumber"
                    returnKeyType="next"
                  />
                  <RelationPicker
                    value={contact.relation}
                    onChange={(v) => updateContact(contact.id, "relation", v)}
                  />
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Save Button */}
      <View style={styles.saveBar}>
        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.btnDisabled]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Save and continue"
          accessibilityState={{ disabled: saving }}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <>
              <Check color="#FFFFFF" size={20} />
              <Text style={styles.saveBtnText}>Save & Continue</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SCREEN_BG,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },

  // Info banner
  banner: {
    flexDirection: "row",
    gap: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "rgba(94, 92, 230, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(94, 92, 230, 0.15)",
    marginBottom: 20,
  },
  bannerIcon: {
    marginTop: 2,
  },
  bannerText: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: DARK,
    marginBottom: 4,
  },
  bannerDesc: {
    fontSize: 12,
    color: MUTED,
    lineHeight: 16,
  },

  // Section
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: MUTED,
    letterSpacing: 0.8,
  },
  sectionMeta: {
    fontSize: 11,
    color: MUTED,
  },
  sectionDesc: {
    fontSize: 12,
    color: MUTED,
    paddingHorizontal: 4,
    marginTop: 4,
    marginBottom: 12,
  },

  // Card
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.04)",
  },

  // Field
  field: {
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: MUTED,
    marginBottom: 6,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: MUTED_BG,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 12,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: DARK,
    paddingVertical: 0,
    height: 48,
  },

  // Contacts list
  contactsList: {
    gap: 12,
  },
  contactHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  contactNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },
  contactNumberText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  contactTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: DARK,
  },
  contactFields: {
    gap: 10,
  },
  contactInput: {
    backgroundColor: MUTED_BG,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 12,
    height: 44,
    paddingHorizontal: 12,
    fontSize: 14,
    color: DARK,
    paddingVertical: 0,
  },

  // Relation picker
  picker: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: MUTED_BG,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 12,
    height: 44,
    paddingHorizontal: 12,
  },
  pickerText: {
    fontSize: 14,
    color: DARK,
  },
  pickerPlaceholder: {
    fontSize: 14,
    color: "rgba(108, 117, 125, 0.7)",
  },
  pickerOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    justifyContent: "flex-end",
  },
  pickerSheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 36,
  },
  pickerSheetTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: MUTED,
    textAlign: "center",
    marginBottom: 12,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  pickerItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  pickerItemText: {
    fontSize: 16,
    color: DARK,
  },
  pickerItemTextSelected: {
    color: PRIMARY,
    fontWeight: "600",
  },

  // Save bar
  saveBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.05)",
  },
  saveBtn: {
    height: 52,
    borderRadius: 20,
    backgroundColor: PRIMARY,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  btnDisabled: {
    opacity: 0.7,
  },
  saveBtnText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});

export default ProfileSetupScreen;
