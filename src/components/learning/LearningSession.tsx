"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PenLine, TextCursorInput, Headphones, PartyPopper } from "lucide-react";
import WordCard from "./WordCard";

interface WordData {
  id: string;
  word: string;
  phonetic: string | null;
  definition: string;
  sentence: { english: string; chinese: string } | null;
  status: string;
}

interface LearningSessionProps {
  unitId: string;
  unitName: string;
  words: WordData[];
}

export default function LearningSession({
  unitId,
  unitName,
  words,
}: LearningSessionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completed, setCompleted] = useState(false);
  const router = useRouter();

  const markProgress = async (wordId: string) => {
    await fetch("/api/learn/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wordId, status: "LEARNING" }),
    });
  };

  const handleNext = async () => {
    const currentWord = words[currentIndex];
    await markProgress(currentWord.id);

    if (currentIndex < words.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setCompleted(true);
    }
  };

  if (completed) {
    const practiceCards = [
      {
        mode: "word",
        label: "听词拼写",
        desc: "听发音，拼写单词",
        icon: PenLine,
      },
      {
        mode: "fillblank",
        label: "句子填空",
        desc: "根据句子语境填入单词",
        icon: TextCursorInput,
      },
      {
        mode: "sentence",
        label: "整句听写",
        desc: "听整句英文并写出",
        icon: Headphones,
      },
    ] as const;

    return (
      <div className="flex flex-col items-center justify-center py-12 text-center px-4">
        <div className="flex justify-center mb-4"><PartyPopper className="w-14 h-14 text-[#FF9600]" /></div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          学习完成！
        </h2>
        <p className="text-gray-500 mb-2">
          {unitName} · {words.length} 个单词
        </p>
        <p className="text-sm text-gray-400 mb-6">
          选择练习模式巩固记忆
        </p>

        <div className="grid grid-cols-3 gap-3 w-full max-w-md mb-4">
          {practiceCards.map(({ mode, label, desc, icon: Icon }) => (
            <button
              key={mode}
              onClick={() => router.push(`/test/${unitId}?mode=${mode}`)}
              className="flex flex-col items-center gap-2 rounded-xl border-2 border-gray-200 p-4 hover:border-[#58CC02] hover:bg-green-50 transition-colors"
            >
              <Icon className="h-6 w-6 text-gray-600" />
              <span className="text-sm font-semibold text-gray-800">{label}</span>
              <span className="text-xs text-gray-400 leading-tight">{desc}</span>
            </button>
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => router.push(`/test/${unitId}`)}
            className="rounded-xl bg-[#58CC02] px-8 py-3 text-lg font-bold text-white hover:bg-[#4CAD02]"
          >
            完整测验
          </button>
          <button
            onClick={() => router.back()}
            className="rounded-xl border border-gray-300 px-8 py-3 text-lg font-medium text-gray-600 hover:bg-gray-50"
          >
            返回
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <h1 className="mb-6 text-center text-lg font-semibold text-gray-600">
        {unitName}
      </h1>
      <WordCard
        word={words[currentIndex]}
        current={currentIndex + 1}
        total={words.length}
        onNext={handleNext}
        isLast={currentIndex === words.length - 1}
      />
    </div>
  );
}
