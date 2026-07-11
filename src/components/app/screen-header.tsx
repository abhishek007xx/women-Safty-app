"use client";

import { ChevronLeft } from "lucide-react";
import { useAppStore } from "@/store/app-store";

interface ScreenHeaderProps {
  title: string;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  subtitle?: string;
}

export function ScreenHeader({ title, onBack, rightAction, subtitle }: ScreenHeaderProps) {
  const goBack = useAppStore((s) => s.goBack);

  return (
    <div className="flex items-center justify-between px-5 py-3 bg-white/80 backdrop-blur-md border-b border-border/50 sticky top-0 z-30">
      <button
        onClick={onBack || goBack}
        className="w-9 h-9 -ml-1 flex items-center justify-center rounded-full hover:bg-muted transition active:scale-95"
        aria-label="Go back"
      >
        <ChevronLeft className="h-6 w-6 text-foreground" />
      </button>
      <div className="flex-1 text-center">
        <h2 className="text-[17px] font-semibold text-foreground">{title}</h2>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="w-9 flex justify-end">{rightAction}</div>
    </div>
  );
}
