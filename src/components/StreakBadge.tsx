"use client";

interface StreakBadgeProps {
  days: number;
}

export default function StreakBadge({ days }: StreakBadgeProps) {
  return (
    <div className="flex items-center gap-1 text-sm font-semibold text-[#FF4B4B]">
      <span>🔥</span>
      <span>{days}</span>
    </div>
  );
}
