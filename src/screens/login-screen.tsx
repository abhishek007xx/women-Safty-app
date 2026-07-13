"use client";

import { useState } from "react";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import Image from "next/image";
import { useAppStore } from "@/store/app-store";

export function LoginScreen() {
  const login = useAppStore((s) => s.login);
  const showScreen = useAppStore((s) => s.showScreen);
  const [email, setEmail] = useState("helloabhi899@gmail.com");
  const [password, setPassword] = useState("12345678");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Please enter both email and password");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    setLoading(true);
    // Simulate auth
    setTimeout(() => {
      const name = email.split("@")[0];
      const displayName = name
        .split(/[._\-0-9]+/)
        .filter((p) => p.length > 0)
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
        .join(" ");
      login(email, displayName || "User");
      setLoading(false);
    }, 1200);
  };

  return (
    <div className="flex-1 flex flex-col bg-white overflow-y-auto no-scrollbar">
      {/* Hero */}
      <div className="relative h-[38%] bg-gradient-to-br from-[#1A1A2E] via-[#2D1B4E] to-[#5E5CE6] flex flex-col items-center justify-center rounded-b-[36px] overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-[#AF52DE]/20 rounded-full -translate-y-1/3 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#FF3B5C]/10 rounded-full translate-y-1/3 -translate-x-1/3" />
        <div className="relative w-24 h-24 rounded-3xl overflow-hidden bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl mb-4">
          <Image
            src="/wayguard-logo.png"
            alt="WayGuard Logo"
            fill
            className="object-contain"
            priority
          />
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight">
          Way<span className="text-[#FF3B5C]">Guard</span>
        </h1>
        <p className="text-white/80 text-sm mt-1 tracking-widest uppercase">Your Way. Our Guard.</p>
      </div>

      {/* Form */}
      <div className="flex-1 px-6 pt-7 pb-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-foreground">Welcome Back</h2>
          <p className="text-sm text-muted-foreground mt-1">Login to stay safe and connected</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          {/* Email */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1.5 block uppercase tracking-wide">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-13 pl-11 pr-4 py-3.5 rounded-2xl bg-muted/60 border border-border text-[15px] text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-[#5E5CE6]/40 focus:border-[#5E5CE6] transition"
                autoComplete="email"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1.5 block uppercase tracking-wide">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full h-13 pl-11 pr-11 py-3.5 rounded-2xl bg-muted/60 border border-border text-[15px] text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-[#5E5CE6]/40 focus:border-[#5E5CE6] transition"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
              {error}
            </div>
          )}

          <div className="flex justify-end">
            <button type="button" className="text-sm font-medium text-[#5E5CE6] hover:underline">
              Forgot Password?
            </button>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-13 py-3.5 rounded-2xl bg-[#5E5CE6] text-white font-semibold text-[15px] shadow-lg shadow-[#5E5CE6]/30 hover:bg-[#4F4FD6] active:scale-[0.98] transition flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Login
                <ArrowRight className="h-5 w-5" />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-border" />
          <span className="text-xs text-muted-foreground font-medium">OR</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* Social Login */}
        <button
          onClick={() => {
            setLoading(true);
            setTimeout(() => {
              login("helloabhi899@gmail.com", "Abhi");
              setLoading(false);
            }, 1000);
          }}
          className="w-full h-13 py-3.5 rounded-2xl bg-white border border-border font-semibold text-[15px] text-foreground hover:bg-muted/50 active:scale-[0.98] transition flex items-center justify-center gap-3"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Continue with Google
        </button>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Don&apos;t have an account?{" "}
          <button
            onClick={() => showScreen("profile-setup")}
            className="font-semibold text-[#5E5CE6] hover:underline"
          >
            Sign Up
          </button>
        </p>
      </div>
    </div>
  );
}
