"use client";

import { useState, useRef, useEffect } from "react";
import { Sparkles, Send, Shield, Route, AlertTriangle, Phone } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { ScreenHeader } from "@/components/app/screen-header";

export function AssistantScreen() {
  const messages = useAppStore((s) => s.messages);
  const addMessage = useAppStore((s) => s.addMessage);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const suggestions = [
    { icon: Route, text: "Find safest route to home", color: "#34C759" },
    { icon: AlertTriangle, text: "Is this area safe at night?", color: "#FF9500" },
    { icon: Phone, text: "What emergency numbers should I know?", color: "#FF3B30" },
    { icon: Shield, text: "Tips for traveling alone safely", color: "#5E5CE6" },
  ];

  const handleSend = async (text?: string) => {
    const message = text || input;
    if (!message.trim() || loading) return;

    addMessage({ role: "user", content: message });
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await res.json();
      addMessage({ role: "assistant", content: data.reply || "I'm here to help you stay safe. What would you like to know?" });
    } catch {
      addMessage({
        role: "assistant",
        content: "I'm having trouble connecting right now, but I'm still here for you. In an emergency, always call 112 immediately.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-muted/30 overflow-hidden">
      <ScreenHeader title="AI Safety Assistant" />

      {/* Header banner */}
      <div className="px-5 py-3 bg-gradient-to-r from-[#5E5CE6]/8 to-[#AF52DE]/8 border-b border-border/30">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#5E5CE6] to-[#AF52DE] flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#34C759] border-2 border-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">WayGuard AI</p>
            <p className="text-xs text-[#34C759] font-medium">● Online & ready to help</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto no-scrollbar px-5 py-4 space-y-3">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            {msg.role === "assistant" && (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#5E5CE6] to-[#AF52DE] flex items-center justify-center shrink-0 mr-2 mt-0.5">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
            )}
            <div
              className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-[#5E5CE6] text-white rounded-br-md"
                  : "bg-white border border-border/50 text-foreground rounded-bl-md"
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#5E5CE6] to-[#AF52DE] flex items-center justify-center shrink-0 mr-2 mt-0.5">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <div className="bg-white border border-border/50 rounded-2xl rounded-bl-md px-4 py-3.5">
              <div className="flex gap-1">
                <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div className="px-5 pb-3">
          <p className="text-xs font-semibold text-muted-foreground mb-2 px-1">Quick suggestions</p>
          <div className="grid grid-cols-2 gap-2">
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => handleSend(s.text)}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-border/50 hover:shadow-md transition text-left active:scale-95"
              >
                <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${s.color}15` }}>
                  <s.icon className="h-3.5 w-3.5" style={{ color: s.color }} />
                </div>
                <span className="text-[11px] font-medium text-foreground leading-tight">{s.text}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="px-5 py-3 bg-white border-t border-border/50 safe-bottom">
        <div className="flex items-center gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Ask about safety..."
            className="flex-1 h-11 px-4 rounded-2xl bg-muted/60 border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#5E5CE6]/30 focus:border-[#5E5CE6] transition"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            className="w-11 h-11 rounded-2xl bg-[#5E5CE6] text-white flex items-center justify-center shadow-md shadow-[#5E5CE6]/30 hover:bg-[#4F4FD6] active:scale-95 transition disabled:opacity-50"
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
