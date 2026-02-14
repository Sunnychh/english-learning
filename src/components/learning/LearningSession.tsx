"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          学习完成！
        </h2>
        <p className="text-gray-500 mb-2">
          {unitName} · {words.length} 个单词
        </p>
        <p className="text-sm text-gray-400 mb-8">
          接下来可以进行听写测验巩固记忆
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => router.push(`/test/${unitId}`)}
            className="rounded-xl bg-[#58CC02] px-8 py-3 text-lg font-bold text-white hover:bg-[#4CAD02]"
          >
            开始测验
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
