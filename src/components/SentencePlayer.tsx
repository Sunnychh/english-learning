"use client";

import { useState } from "react";
import { Play, Square, Turtle, Languages } from "lucide-react";
import { useTTS } from "@/hooks/useTTS";
import { useWordHighlight } from "@/hooks/useWordHighlight";
import { useWordLookup } from "@/hooks/useWordLookup";
import { isWordForm } from "@/lib/word-forms";
import WordTooltip from "@/components/WordTooltip";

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

  const { activeLookup, lookup, closeLookup } = useWordLookup();

  const handlePlay = () => {
    if (speaking) {
      stop();
      reset();
    } else {
      speak(english);
    }
  };

  const handleWordClick = (
    e: React.MouseEvent<HTMLSpanElement>,
    tokenText: string
  ) => {
    e.stopPropagation();
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    lookup(tokenText, rect, english);
  };

  return (
    <div className="space-y-3">
      {/* 句子显示 */}
      <div className="rounded-xl bg-gray-50 p-4">
        <p className="text-lg leading-relaxed">
          {tokens.map((token, i) => {
            const isTarget =
              targetWord &&
              isWordForm(token.text, targetWord);
            const isActive = i === activeIndex;

            let className =
              "inline-block px-0.5 rounded transition-colors cursor-pointer ";
            if (isActive) {
              className += "bg-yellow-300 ";
            }
            if (isTarget) {
              className += "font-bold text-[#1CB0F6] ";
            }
            className +=
              "hover:underline hover:decoration-dashed hover:decoration-gray-400 ";

            return (
              <span
                key={i}
                className={className}
                onClick={(e) => handleWordClick(e, token.text)}
              >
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
          {speaking ? (
            <><Square className="w-4 h-4" /> 停止</>
          ) : (
            <><Play className="w-4 h-4" /> 播放</>
          )}
        </button>

        <button
          onClick={() => {
            stop();
            reset();
            speak(english, 0.6);
          }}
          className="flex items-center gap-1.5 rounded-lg bg-[#58CC02]/70 px-3 py-2 text-sm font-medium text-white hover:bg-[#58CC02]/80"
        >
          <Turtle className="w-4 h-4" /> 慢速
        </button>

        <button
          onClick={() => setShowChinese(!showChinese)}
          className="flex items-center gap-1.5 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
        >
          <Languages className="w-4 h-4" />
          {showChinese ? "隐藏翻译" : "显示翻译"}
        </button>
      </div>

      {/* 中文翻译 */}
      {showChinese && (
        <p className="text-sm text-gray-500 pl-1">{chinese}</p>
      )}

      {/* 单词释义浮窗 */}
      {activeLookup && (
        <WordTooltip
          word={activeLookup.result.word}
          phonetic={activeLookup.result.phonetic}
          definition={activeLookup.result.definition}
          found={activeLookup.result.found}
          anchorRect={activeLookup.anchorRect}
          onClose={closeLookup}
        />
      )}
    </div>
  );
}
