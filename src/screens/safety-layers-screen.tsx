"use client";

import { Shield, Info } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { ScreenHeader } from "@/components/app/screen-header";

export function SafetyLayersScreen() {
  const safetyLayers = useAppStore((s) => s.safetyLayers);
  const toggleLayer = useAppStore((s) => s.toggleLayer);
  const showScreen = useAppStore((s) => s.showScreen);

  const activeCount = safetyLayers.filter((l) => l.enabled).length;

  return (
    <div className="flex-1 flex flex-col bg-muted/30 overflow-hidden">
      <ScreenHeader title="Safety Layers" />

      <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-4">
        {/* Summary card */}
        <div className="rounded-3xl bg-gradient-to-br from-[#5E5CE6] to-[#AF52DE] p-4 text-white shadow-lg shadow-[#5E5CE6]/20 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
              <Shield className="h-6 w-6 text-white" fill="currentColor" />
            </div>
            <div>
              <h3 className="text-base font-bold">{activeCount} layers active</h3>
              <p className="text-xs opacity-90">Customize your safety map view</p>
            </div>
          </div>
        </div>

        {/* Tip */}
        <div className="flex gap-2.5 p-3.5 rounded-2xl bg-[#FF9500]/8 border border-[#FF9500]/15 mb-4">
          <Info className="h-4 w-4 text-[#FF9500] shrink-0 mt-0.5" />
          <p className="text-xs text-foreground/80 leading-relaxed">
            Enable layers to see safety data overlaid on your map. More layers = better awareness.
          </p>
        </div>

        {/* Layers List */}
        <div className="space-y-2.5">
          {safetyLayers.map((layer) => (
            <div
              key={layer.id}
              className="bg-white rounded-2xl p-3.5 border border-border/50 flex items-center gap-3"
            >
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl shrink-0"
                style={{ backgroundColor: `${layer.color}15` }}
              >
                {layer.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-foreground">{layer.label}</h4>
                <p className="text-xs text-muted-foreground truncate">{layer.description}</p>
              </div>
              <button
                onClick={() => toggleLayer(layer.id)}
                className={`relative w-12 h-7 rounded-full transition shrink-0 ${
                  layer.enabled ? "bg-[#34C759]" : "bg-muted"
                }`}
                aria-label={`Toggle ${layer.label}`}
              >
                <span
                  className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-md transition-all ${
                    layer.enabled ? "left-6" : "left-1"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>

        {/* Crime Risk CTA */}
        <button
          onClick={() => showScreen("crime-risk")}
          className="w-full mt-4 p-4 rounded-2xl bg-white border border-border/50 flex items-center gap-3 hover:shadow-md transition text-left"
        >
          <div className="w-11 h-11 rounded-2xl bg-red-100 flex items-center justify-center">
            <span className="text-xl">🔥</span>
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-semibold text-foreground">View Crime Risk Map</h4>
            <p className="text-xs text-muted-foreground">See heatmap of reported incidents</p>
          </div>
          <span className="text-muted-foreground">›</span>
        </button>

        {/* CCTV Cameras CTA */}
        <button
          onClick={() => showScreen("nearby")}
          className="w-full mt-2.5 p-4 rounded-2xl bg-white border border-border/50 flex items-center gap-3 hover:shadow-md transition text-left"
        >
          <div className="w-11 h-11 rounded-2xl bg-[#AF52DE]/10 flex items-center justify-center">
            <span className="text-xl">📹</span>
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-semibold text-foreground">View CCTV Cameras</h4>
            <p className="text-xs text-muted-foreground">100+ surveillance points across Delhi</p>
          </div>
          <span className="text-muted-foreground">›</span>
        </button>
      </div>
    </div>
  );
}
