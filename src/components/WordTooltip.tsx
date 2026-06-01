"use client";

import { useEffect, useRef } from "react";
import { Volume2 } from "lucide-react";
import { useTTS } from "@/hooks/useTTS";

interface WordTooltipProps {
  word: string;
  phonetic?: string | null;
  definition?: string;
  found: boolean;
  anchorRect: DOMRect;
  onClose: () => void;
}

export default function WordTooltip({
  word,
  phonetic,
  definition,
  found,
  anchorRect,
  onClose,
}: WordTooltipProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { speak } = useTTS();

  // Click outside to close
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  // Calculate position: prefer above the word, fallback below
  const tooltipWidth = 240;
  const gap = 8;
  let top = anchorRect.top - gap;
  let transformY = "-100%";

  // If not enough space above, place below
  if (anchorRect.top < 120) {
    top = anchorRect.bottom + gap;
    transformY = "0";
  }

  let left = anchorRect.left + anchorRect.width / 2;
  // Clamp to viewport
  const margin = 12;
  if (left - tooltipWidth / 2 < margin) {
    left = margin + tooltipWidth / 2;
  } else if (left + tooltipWidth / 2 > window.innerWidth - margin) {
    left = window.innerWidth - margin - tooltipWidth / 2;
  }

  return (
    <div
      ref={ref}
      className="fixed z-50 rounded-xl bg-white shadow-lg border border-gray-200 p-3"
      style={{
        top,
        left,
        transform: `translate(-50%, ${transformY})`,
        width: tooltipWidth,
      }}
    >
      {found ? (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-900">{word}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                speak(word);
              }}
              className="flex items-center justify-center w-7 h-7 rounded-full bg-[#E5F4FF] text-[#1CB0F6] hover:bg-[#D0EDFF]"
              title="朗读"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
          {phonetic && (
            <p className="text-xs text-gray-400">{phonetic}</p>
          )}
          {definition && (
            <div className="text-sm text-gray-700 space-y-0.5">
              {definition.split("\n").map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          )}
        </div>
      ) : (
        <p className="text-sm text-gray-400">未找到释义</p>
      )}
    </div>
  );
}
