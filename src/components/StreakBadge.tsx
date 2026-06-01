"use client";

import { Flame } from "lucide-react";

interface StreakBadgeProps {
  days: number;
}

export default function StreakBadge({ days }: StreakBadgeProps) {
  return (
    <div className="flex items-center gap-1 text-sm font-semibold text-[#FF4B4B]">
      <Flame className="w-4 h-4" />
      <span>{days}</span>
    </div>
  );
}
