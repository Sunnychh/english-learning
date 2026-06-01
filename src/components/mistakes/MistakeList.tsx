"use client";

import { PartyPopper } from "lucide-react";

interface MistakeItem {
  id: string;
  type: string;
  wrongAnswer: string;
  correctAnswer: string;
  errorCount: number;
  consecutiveCorrect: number;
  word: {
    word: string;
    definition: string;
    phonetic: string | null;
  };
}

interface MistakeListProps {
  mistakes: MistakeItem[];
  onPractice: () => void;
}

const typeLabels: Record<string, string> = {
  SPELLING: "拼写",
  LISTENING: "听力",
  TRANSLATION: "翻译",
};

const typeColors: Record<string, string> = {
  SPELLING: "bg-[#FF4B4B]/10 text-[#FF4B4B]",
  LISTENING: "bg-[#FF9600]/10 text-[#FF9600]",
  TRANSLATION: "bg-[#CE82FF]/10 text-[#CE82FF]",
};

export default function MistakeList({ mistakes, onPractice }: MistakeListProps) {
  if (mistakes.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="flex justify-center mb-3"><PartyPopper className="w-10 h-10 text-[#FF9600]" /></div>
        <p className="text-gray-500">没有错题，继续保持！</p>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={onPractice}
        className="mb-6 w-full rounded-xl bg-[#FF9600] py-3 font-bold text-white hover:bg-[#E68600]"
      >
        练习全部错题（{mistakes.length}）
      </button>

      <div className="space-y-3">
        {mistakes.map((m) => (
          <div
            key={m.id}
            className="rounded-xl border border-gray-200 p-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-gray-900">{m.word.word}</h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      typeColors[m.type] || ""
                    }`}
                  >
                    {typeLabels[m.type] || m.type}
                  </span>
                </div>
                <p className="text-sm text-gray-500">{m.word.definition}</p>
              </div>
              <div className="text-right text-xs text-gray-400">
                <p>错 {m.errorCount} 次</p>
                <p>连对 {m.consecutiveCorrect}/3</p>
              </div>
            </div>
            <div className="mt-2 flex gap-4 text-sm">
              <span className="text-[#FF4B4B]">
                错误：{m.wrongAnswer}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
