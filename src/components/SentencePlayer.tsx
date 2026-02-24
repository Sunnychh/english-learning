"use client";

import { useState } from "react";
import { useTTS } from "@/hooks/useTTS";
import { useWordHighlight } from "@/hooks/useWordHighlight";

interface SentencePlayerProps {
  english: string;
  chinese: string;
  targetWord?: string;
}

export default function SentencePlayer({
  english,
  chinese,
  targetWord,
}: SentencePlayerProps) {
  const [showChinese, setShowChinese] = useState(false);
  const { tokens, activeIndex, handleBoundary, reset } =
    useWordHighlight(english);

  const { speak, stop, speaking } = useTTS({
    onBoundary: handleBoundary,
    onEnd: reset,
  });

  const handlePlay = () => {
    if (speaking) {
      stop();
      reset();
    } else {
      speak(english);
    }
  };

  return (
    <div className="space-y-3">
      {/* 句子显示 */}
      <div className="rounded-xl bg-gray-50 p-4">
        <p className="text-lg leading-relaxed">
          {tokens.map((token, i) => {
            const isTarget =
              targetWord &&
              token.text.toLowerCase().replace(/[^a-z]/g, "") ===
                targetWord.toLowerCase();
            const isActive = i === activeIndex;

            let className = "inline-block px-0.5 rounded transition-colors ";
            if (isActive) {
              className += "bg-yellow-300 ";
            }
            if (isTarget) {
              className += "font-bold text-[#1CB0F6] ";
            }

            return (
              <span key={i} className={className}>
                {token.text}{" "}
              </span>
            );
          })}
        </p>
      </div>

      {/* 控制按钮 */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={handlePlay}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            speaking
              ? "bg-[#FF4B4B] text-white"
              : "bg-[#58CC02] text-white hover:bg-[#4CAD02]"
          }`}
        >
          {speaking ? "⏹ 停止" : "▶ 播放"}
        </button>

        <button
          onClick={() => {
            stop();
            reset();
            speak(english, 0.6);
          }}
          className="rounded-lg bg-[#58CC02]/70 px-3 py-2 text-sm font-medium text-white hover:bg-[#58CC02]/80"
        >
          🐢 慢速
        </button>

        <button
          onClick={() => setShowChinese(!showChinese)}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
        >
          {showChinese ? "隐藏翻译" : "显示翻译"}
        </button>
      </div>

      {/* 中文翻译 */}
      {showChinese && (
        <p className="text-sm text-gray-500 pl-1">{chinese}</p>
      )}
    </div>
  );
}
