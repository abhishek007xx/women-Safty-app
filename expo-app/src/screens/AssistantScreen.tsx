import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import {
  Sparkles,
  Send,
  Shield,
  Route,
  AlertTriangle,
  Phone,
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

// Platform-aware backend URL. Android emulator uses 10.0.2.2 to reach host localhost.
const API_URL =
  Platform.OS === "android"
    ? "http://10.0.2.2:3000/api/assistant"
    : "http://localhost:3000/api/assistant";

interface Suggestion {
  icon: LucideIcon;
  text: string;
  color: string;
}

const suggestions: Suggestion[] = [
  { icon: Route, text: "Find safest route to home", color: COLORS.green },
  { icon: AlertTriangle, text: "Is this area safe at night?", color: COLORS.orange },
  { icon: Phone, text: "What emergency numbers should I know?", color: COLORS.red },
  { icon: Shield, text: "Tips for traveling alone safely", color: COLORS.primary },
];

const FALLBACK_RESPONSE =
  "I'm here to help you stay safe. 🆘 In an emergency, always dial these numbers right away:\n\n• 112 — Emergency Response Support System (all India)\n• 181 — Women's Helpline\n• 1098 — Child Helpline\n\nYou can also share your live location with trusted contacts from the Live Location screen, and trigger SOS from the home screen. How else can I assist you?";

export function AssistantScreen() {
  const messages = useAppStore((s) => s.messages);
  const addMessage = useAppStore((s) => s.addMessage);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (scrollRef.current) {
      setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      }, 80);
    }
  }, [messages, loading]);

  const fetchAssistantReply = async (message: string): Promise<string> => {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (!res.ok) throw new Error("bad response");
      const data = await res.json();
      return (
        data.reply ||
        "I'm here to help you stay safe. What would you like to know?"
      );
    } catch {
      return FALLBACK_RESPONSE;
    }
  };

  const handleSend = async (text?: string) => {
    const message = (text || input).trim();
    if (!message || loading) return;

    addMessage({ role: "user", content: message });
    setInput("");
    setLoading(true);

    const reply = await fetchAssistantReply(message);
    addMessage({ role: "assistant", content: reply });
    setLoading(false);
  };

  const showSuggestions = messages.length <= 1;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
    >
      <ScreenHeader title="AI Safety Assistant" />

      {/* Header banner */}
      <View style={styles.headerBanner}>
        <View style={styles.bannerRow}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              <Sparkles color="#FFFFFF" size={20} />
            </View>
            <View style={styles.onlineDot} />
          </View>
          <View>
            <Text style={styles.bannerTitle}>SafeHer AI</Text>
            <Text style={styles.bannerSub}>● Online & ready to help</Text>
          </View>
        </View>
      </View>

      {/* Messages */}
      <ScrollView
        ref={scrollRef}
        style={styles.messagesScroll}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {messages.map((msg) => (
          <View
            key={msg.id}
            style={[
              styles.msgRow,
              msg.role === "user" ? styles.msgRowUser : styles.msgRowAI,
            ]}
          >
            {msg.role === "assistant" && (
              <View style={styles.msgAvatar}>
                <Sparkles color="#FFFFFF" size={14} />
              </View>
            )}
            <View
              style={[
                styles.bubble,
                msg.role === "user" ? styles.bubbleUser : styles.bubbleAI,
              ]}
            >
              <Text
                style={[
                  styles.bubbleText,
                  msg.role === "user"
                    ? styles.bubbleTextUser
                    : styles.bubbleTextAI,
                ]}
              >
                {msg.content}
              </Text>
            </View>
          </View>
        ))}

        {loading && (
          <View style={[styles.msgRow, styles.msgRowAI]}>
            <View style={styles.msgAvatar}>
              <Sparkles color="#FFFFFF" size={14} />
            </View>
            <View style={[styles.bubble, styles.bubbleAI, styles.typingBubble]}>
              <ActivityIndicator size="small" color={COLORS.muted} />
            </View>
          </View>
        )}
      </ScrollView>

      {/* Quick suggestions */}
      {showSuggestions && (
        <View style={styles.suggestionsWrap}>
          <Text style={styles.suggestionsTitle}>Quick suggestions</Text>
          <View style={styles.suggestionsGrid}>
            {suggestions.map((s, i) => {
              const Icon = s.icon;
              return (
                <TouchableOpacity
                  key={i}
                  style={styles.suggestionBtn}
                  onPress={() => handleSend(s.text)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.suggestionIcon,
                      { backgroundColor: `${s.color}1A` },
                    ]}
                  >
                    <Icon color={s.color} size={14} />
                  </View>
                  <Text style={styles.suggestionText}>{s.text}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {/* Input bar */}
      <View style={styles.inputBar}>
        <View style={styles.inputWrap}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Ask about safety..."
            placeholderTextColor={COLORS.muted}
            multiline={false}
            returnKeyType="send"
            onSubmitEditing={() => handleSend()}
            editable={!loading}
          />
        </View>
        <TouchableOpacity
          style={[styles.sendBtn, (!input.trim() || loading) && styles.sendBtnDisabled]}
          onPress={() => handleSend()}
          disabled={!input.trim() || loading}
          activeOpacity={0.85}
        >
          <Send color="#FFFFFF" size={18} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  // Header banner
  headerBanner: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: "rgba(94, 92, 230, 0.08)",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  bannerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatarWrap: {
    position: "relative",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  onlineDot: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.green,
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  bannerTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
  },
  bannerSub: {
    fontSize: 12,
    fontWeight: "500",
    color: COLORS.green,
    marginTop: 2,
  },
  // Messages
  messagesScroll: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  msgRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  msgRowUser: {
    justifyContent: "flex-end",
  },
  msgRowAI: {
    justifyContent: "flex-start",
  },
  msgAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  bubble: {
    maxWidth: "75%",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
  },
  bubbleUser: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 6,
  },
  bubbleAI: {
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderBottomLeftRadius: 6,
  },
  bubbleText: {
    fontSize: 14,
    lineHeight: 20,
  },
  bubbleTextUser: {
    color: "#FFFFFF",
  },
  bubbleTextAI: {
    color: COLORS.text,
  },
  typingBubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  // Suggestions
  suggestionsWrap: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  suggestionsTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.muted,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  suggestionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  suggestionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 12,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    width: "48%",
  },
  suggestionIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  suggestionText: {
    flex: 1,
    fontSize: 11,
    fontWeight: "500",
    color: COLORS.text,
    lineHeight: 13,
  },
  // Input
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: COLORS.cardBg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  inputWrap: {
    flex: 1,
  },
  input: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: "rgba(0, 0, 0, 0.04)",
    borderWidth: 1,
    borderColor: COLORS.border,
    fontSize: 14,
    color: COLORS.text,
    paddingVertical: 0,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  sendBtnDisabled: {
    opacity: 0.5,
  },
});
