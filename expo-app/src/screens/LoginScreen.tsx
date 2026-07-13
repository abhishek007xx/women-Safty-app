import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Shield, Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react-native";
import Svg, { Path } from "react-native-svg";
import { useAppStore } from "@/store/app-store";

// SafeHer color scheme
// Primary blue: #5E5CE6 | Red: #FF3B30 | Green: #34C759 | Purple: #AF52DE | Orange: #FF9500
// Dark text: #1A1A2E | Muted gray: #6C757D

const PRIMARY = "#5E5CE6";
const DARK = "#1A1A2E";
const MUTED = "#6C757D";
const BORDER = "#E5E7EB";
const MUTED_BG = "#F4F4F6";

/**
 * GoogleIcon — the same 4-color Google "G" mark used by the web app,
 * rendered with `react-native-svg` (already a project dependency).
 */
function GoogleIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <Path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <Path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <Path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </Svg>
  );
}

/**
 * LoginScreen — auth entry screen mirroring the web app's login page.
 *
 * Layout:
 *  - Top hero section (~38% height) with solid #5E5CE6 background, rounded
 *    bottom corners, decorative translucent circles, the SafeHer shield logo,
 *    app name and tagline.
 *  - Bottom form section (white) inside a ScrollView: "Welcome Back" heading,
 *    email + password fields (pre-filled with the demo credentials), error
 *    banner, "Forgot Password?" link, primary "Login" button, "OR" divider,
 *    "Continue with Google" button, and a "Sign Up" link to profile-setup.
 *
 * On submit, the demo credentials are validated and `login(email, name)` is
 * called on the store — the name is derived from the email's local part
 * (matching the web's extraction logic). The Google button logs in as the
 * hardcoded demo user "Abhi".
 */
export function LoginScreen() {
  const login = useAppStore((s) => s.login);
  const showScreen = useAppStore((s) => s.showScreen);

  const [email, setEmail] = useState("helloabhi899@gmail.com");
  const [password, setPassword] = useState("12345678");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Derive a display name from the email's local part, e.g.
  // "helloabhi899@gmail.com" → "Helloabhi", "john.doe_42@x.com" → "John Doe".
  const extractName = (emailAddr: string): string => {
    const local = emailAddr.split("@")[0] || "";
    const parts = local
      .split(/[._\-0-9]+/)
      .filter((p) => p.length > 0)
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase());
    return parts.join(" ").trim() || "User";
  };

  const handleLogin = () => {
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter both email and password");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    setLoading(true);
    // Simulate an auth round-trip (mirrors the web's 1.2s setTimeout).
    setTimeout(() => {
      const displayName = extractName(email.trim());
      login(email.trim(), displayName);
      setLoading(false);
    }, 1200);
  };

  const handleGoogleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      login("helloabhi899@gmail.com", "Abhi");
      setLoading(false);
    }, 1000);
  };

  return (
    <View style={styles.container}>
      {/* Hero */}
      <View style={styles.hero}>
        <View style={styles.heroCircle1} />
        <View style={styles.heroCircle2} />

        <View style={styles.logoBox}>
          <Shield color="#FFFFFF" size={40} fill="#FFFFFF" strokeWidth={0} />
        </View>
        <Text style={styles.heroTitle}>SafeHer</Text>
        <Text style={styles.heroSubtitle}>Your Safety, Our Priority</Text>
      </View>

      {/* Form */}
      <ScrollView
        style={styles.formScroll}
        contentContainerStyle={styles.formContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.welcomeWrap}>
          <Text style={styles.welcomeTitle}>Welcome Back</Text>
          <Text style={styles.welcomeSubtitle}>
            Login to stay safe and connected
          </Text>
        </View>

        {/* Email */}
        <View style={styles.field}>
          <Text style={styles.label}>EMAIL ADDRESS</Text>
          <View style={styles.inputWrap}>
            <Mail color={MUTED} size={20} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor="rgba(108, 117, 125, 0.6)"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              textContentType="emailAddress"
              returnKeyType="next"
            />
          </View>
        </View>

        {/* Password */}
        <View style={styles.field}>
          <Text style={styles.label}>PASSWORD</Text>
          <View style={styles.inputWrap}>
            <Lock color={MUTED} size={20} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              placeholderTextColor="rgba(108, 117, 125, 0.6)"
              secureTextEntry={!showPassword}
              autoComplete="password"
              autoCorrect={false}
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={handleLogin}
            />
            <TouchableOpacity
              onPress={() => setShowPassword((p) => !p)}
              style={styles.rightIconBtn}
              activeOpacity={0.5}
              accessibilityRole="button"
              accessibilityLabel={showPassword ? "Hide password" : "Show password"}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              {showPassword ? (
                <EyeOff color={MUTED} size={20} />
              ) : (
                <Eye color={MUTED} size={20} />
              )}
            </TouchableOpacity>
          </View>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.forgotWrap}>
          <TouchableOpacity activeOpacity={0.6} accessibilityRole="button">
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>
        </View>

        {/* Login Button */}
        <TouchableOpacity
          style={[styles.loginBtn, loading && styles.btnDisabled]}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Login"
          accessibilityState={{ disabled: loading }}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <>
              <Text style={styles.loginBtnText}>Login</Text>
              <ArrowRight color="#FFFFFF" size={20} />
            </>
          )}
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>OR</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Google Login */}
        <TouchableOpacity
          style={[styles.googleBtn, loading && styles.btnDisabled]}
          onPress={handleGoogleLogin}
          disabled={loading}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Continue with Google"
          accessibilityState={{ disabled: loading }}
        >
          <GoogleIcon />
          <Text style={styles.googleBtnText}>Continue with Google</Text>
        </TouchableOpacity>

        {/* Sign Up */}
        <View style={styles.signUpWrap}>
          <Text style={styles.signUpText}>Don't have an account? </Text>
          <TouchableOpacity
            onPress={() => showScreen("profile-setup")}
            activeOpacity={0.6}
            accessibilityRole="button"
            accessibilityLabel="Sign up"
            hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
          >
            <Text style={styles.signUpLink}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  hero: {
    height: "38%",
    backgroundColor: PRIMARY,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 24,
  },
  heroCircle1: {
    position: "absolute",
    top: -80,
    right: -60,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  heroCircle2: {
    position: "absolute",
    bottom: -50,
    left: -40,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  logoBox: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  heroTitle: {
    fontSize: 30,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  heroSubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.85)",
    fontWeight: "500",
  },
  formScroll: {
    flex: 1,
  },
  formContent: {
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 32,
  },
  welcomeWrap: {
    marginBottom: 24,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: DARK,
    letterSpacing: -0.3,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: MUTED,
    marginTop: 4,
  },
  field: {
    marginBottom: 16,
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
    color: MUTED,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: MUTED_BG,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 16,
    height: 56,
    paddingHorizontal: 14,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: DARK,
    paddingVertical: 0,
    height: 56,
  },
  rightIconBtn: {
    padding: 6,
    marginLeft: 6,
  },
  errorBox: {
    backgroundColor: "#FFF5F5",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 13,
    color: "#FF3B30",
  },
  forgotWrap: {
    alignItems: "flex-end",
    marginBottom: 16,
  },
  forgotText: {
    fontSize: 13,
    fontWeight: "500",
    color: PRIMARY,
  },
  loginBtn: {
    height: 56,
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
  loginBtnText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 24,
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: BORDER,
  },
  dividerText: {
    fontSize: 12,
    color: MUTED,
    fontWeight: "500",
  },
  googleBtn: {
    height: 56,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  googleBtnText: {
    fontSize: 16,
    fontWeight: "600",
    color: DARK,
  },
  signUpWrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 24,
  },
  signUpText: {
    fontSize: 14,
    color: MUTED,
  },
  signUpLink: {
    fontSize: 14,
    fontWeight: "600",
    color: PRIMARY,
  },
});

export default LoginScreen;
