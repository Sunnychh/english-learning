"use client";

import { Zap } from "lucide-react";

interface XPDisplayProps {
  xp: number;
}

export default function XPDisplay({ xp }: XPDisplayProps) {
  return (
    <div className="flex items-center gap-1 text-sm font-semibold text-[#FF9600]">
      <Zap className="w-4 h-4" />
      <span>{xp}</span>
    </div>
  );
}
