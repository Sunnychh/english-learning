"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Target } from "lucide-react";
import SentencePlayer from "@/components/SentencePlayer";

interface ReviewWord {
  progressId: string;
  wordId: string;
  word: string;
  phonetic: string | null;
  definition: string;
  sentence: { english: string; chinese: string } | null;
}

interface ReviewSessionProps {
  words: ReviewWord[];
}

const qualityButtons = [
  { label: "忘了", quality: 1, color: "bg-[#FF4B4B]" },
  { label: "困难", quality: 3, color: "bg-[#FF9600]" },
  { label: "记得", quality: 4, color: "bg-[#1CB0F6]" },
  { label: "简单", quality: 5, color: "bg-[#58CC02]" },
];

export default function ReviewSession({ words }: ReviewSessionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [stats, setStats] = useState({ remembered: 0, forgot: 0 });
  const router = useRouter();

  const current = words[currentIndex];

  const handleRate = async (quality: number) => {
    await fetch("/api/daily-review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wordId: current.wordId, quality }),
    });

    setStats((prev) => ({
      remembered: quality >= 3 ? prev.remembered + 1 : prev.remembered,
      forgot: quality < 3 ? prev.forgot + 1 : prev.forgot,
    }));

    if (currentIndex < words.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setRevealed(false);
    } else {
      setCompleted(true);
    }
  };

  if (completed) {
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <div className="flex justify-center mb-4"><Target className="w-14 h-14 text-[#58CC02]" /></div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          今日复习完成！
        </h2>
        <p className="text-gray-500 mb-6">
          复习了 {words.length} 个单词
        </p>
        <div className="flex gap-6 mb-8">
          <div className="text-center">
            <div className="text-2xl font-bold text-[#58CC02]">
              {stats.remembered}
            </div>
            <div className="text-sm text-gray-400">记住</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-[#FF4B4B]">
              {stats.forgot}
            </div>
            <div className="text-sm text-gray-400">忘记</div>
          </div>
        </div>
        <button
          onClick={() => router.push("/")}
          className="rounded-xl bg-[#58CC02] px-8 py-3 font-bold text-white hover:bg-[#4CAD02]"
        >
          返回首页
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <div className="mb-4 text-sm text-gray-500 text-center">
        每日复习 · {currentIndex + 1} / {words.length}
      </div>
      <div className="h-2 w-full rounded-full bg-gray-200 mb-8">
        <div
          className="h-2 rounded-full bg-[#58CC02] transition-all"
          style={{ width: `${((currentIndex + 1) / words.length) * 100}%` }}
        />
      </div>

      <div className="rounded-2xl border-2 border-gray-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-4xl font-bold text-gray-900 mb-2">
          {current.word}
        </h2>
        {current.phonetic && (
          <p className="text-lg text-gray-400 mb-4">{current.phonetic}</p>
        )}

        {!revealed ? (
          <button
            onClick={() => setRevealed(true)}
            className="mt-4 rounded-xl border-2 border-dashed border-gray-300 px-8 py-4 text-gray-400 hover:border-gray-400 hover:text-gray-500"
          >
            点击查看释义
          </button>
        ) : (
          <div className="mt-4">
            <p className="text-xl text-gray-700 mb-4">{current.definition}</p>
            {current.sentence && (
              <div className="text-left mt-4">
                <SentencePlayer
                  english={current.sentence.english}
                  chinese={current.sentence.chinese}
                  targetWord={current.word}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {revealed && (
        <div className="mt-6">
          <p className="text-center text-sm text-gray-400 mb-3">你记住了吗？</p>
          <div className="grid grid-cols-4 gap-2">
            {qualityButtons.map((btn) => (
              <button
                key={btn.quality}
                onClick={() => handleRate(btn.quality)}
                className={`${btn.color} rounded-xl py-3 text-sm font-bold text-white`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
