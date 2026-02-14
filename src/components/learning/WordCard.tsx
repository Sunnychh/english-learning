"use client";

import SentencePlayer from "@/components/SentencePlayer";

interface WordData {
  id: string;
  word: string;
  phonetic: string | null;
  definition: string;
  sentence: { english: string; chinese: string } | null;
  status: string;
}

interface WordCardProps {
  word: WordData;
  current: number;
  total: number;
  onNext: () => void;
  isLast: boolean;
}

export default function WordCard({
  word,
  current,
  total,
  onNext,
  isLast,
}: WordCardProps) {
  return (
    <div className="flex flex-col items-center">
      {/* 进度 */}
      <div className="mb-6 w-full">
        <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
          <span>
            {current} / {total}
          </span>
          <span>{Math.round((current / total) * 100)}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-gray-200">
          <div
            className="h-2 rounded-full bg-[#58CC02] transition-all duration-300"
            style={{ width: `${(current / total) * 100}%` }}
          />
        </div>
      </div>

      {/* 单词卡 */}
      <div className="w-full rounded-2xl border-2 border-gray-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-4xl font-bold text-gray-900 mb-2">{word.word}</h2>
        {word.phonetic && (
          <p className="text-lg text-gray-400 mb-4">{word.phonetic}</p>
        )}
        <p className="text-xl text-gray-700 mb-6">{word.definition}</p>

        {/* 例句 */}
        {word.sentence && (
          <div className="mt-4 text-left">
            <SentencePlayer
              english={word.sentence.english}
              chinese={word.sentence.chinese}
              targetWord={word.word}
            />
          </div>
        )}
      </div>

      {/* 下一个按钮 */}
      <button
        onClick={onNext}
        className="mt-6 w-full rounded-xl bg-[#58CC02] py-4 text-lg font-bold text-white hover:bg-[#4CAD02] transition-colors"
      >
        {isLast ? "完成学习 ✓" : "下一个 →"}
      </button>
    </div>
  );
}
