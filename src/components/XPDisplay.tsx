"use client";

interface XPDisplayProps {
  xp: number;
}

export default function XPDisplay({ xp }: XPDisplayProps) {
  return (
    <div className="flex items-center gap-1 text-sm font-semibold text-[#FF9600]">
      <span>⚡</span>
      <span>{xp}</span>
    </div>
  );
}
