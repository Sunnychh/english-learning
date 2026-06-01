"use client";

import { useState } from "react";
import { Volume2, Check, X } from "lucide-react";
import { useTTS } from "@/hooks/useTTS";
import { compareWords } from "@/lib/text-comparison";

interface MistakeItem {
  id: string;
  type: string;
  word: {
    word: string;
    definition: string;
    phonetic: string | null;
    sentences?: Array<{ english: string; chinese: string }>;
  };
}

interface MistakePracticeProps {
  mistakes: MistakeItem[];
  onComplete: () => void;
}

export default function MistakePractice({
  mistakes,
  onComplete,
}: MistakePracticeProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [stats, setStats] = useState({ correct: 0, wrong: 0 });

  const { speak } = useTTS({ rate: 0.8 });
  const current = mistakes[currentIndex];

  const handleSubmit = async () => {
    if (!input.trim()) return;
    const correct = compareWords(input.trim(), current.word.word);

    // 更新错题记录
    await fetch("/api/mistakes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mistakeId: current.id, correct }),
    });

    setStats((prev) => ({
      correct: correct ? prev.correct + 1 : prev.correct,
      wrong: correct ? prev.wrong : prev.wrong + 1,
    }));

    setFeedback(correct ? "correct" : "wrong");

    setTimeout(() => {
      if (currentIndex < mistakes.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setInput("");
        setFeedback(null);
      } else {
        onComplete();
      }
    }, 1500);
  };

  return (
    <div className="flex flex-col items-center py-8">
      <div className="mb-4 text-sm text-gray-500">
        错题练习 · {currentIndex + 1} / {mistakes.length}
      </div>
      <div className="h-2 w-full max-w-md rounded-full bg-gray-200 mb-8">
        <div
          className="h-2 rounded-full bg-[#FF9600] transition-all"
          style={{
            width: `${((currentIndex + 1) / mistakes.length) * 100}%`,
          }}
        />
      </div>

      <p className="text-sm text-gray-400 mb-2">{current.word.definition}</p>
      {current.word.phonetic && (
        <p className="text-sm text-gray-300 mb-4">{current.word.phonetic}</p>
      )}

      <button
        onClick={() => speak(current.word.word)}
        className="mb-6 flex items-center gap-2 rounded-full bg-[#1CB0F6] px-6 py-3 text-white hover:bg-[#1A9FE0]"
      >
        <Volume2 className="w-5 h-5" /> 听发音
      </button>

      {feedback === null ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          className="w-full max-w-md"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="输入正确的单词..."
            autoFocus
            className="w-full rounded-xl border-2 border-gray-300 p-4 text-center text-xl focus:border-[#FF9600] focus:outline-none"
          />
          <button
            type="submit"
            className="mt-4 w-full rounded-xl bg-[#FF9600] py-3 font-bold text-white hover:bg-[#E68600]"
          >
            确认
          </button>
        </form>
      ) : feedback === "correct" ? (
        <div className="text-[#58CC02] text-center">
          <div className="flex justify-center mb-2"><Check className="w-10 h-10" /></div>
          <p className="text-lg font-bold">正确！</p>
        </div>
      ) : (
        <div className="text-[#FF4B4B] text-center">
          <div className="flex justify-center mb-2"><X className="w-10 h-10" /></div>
          <p className="text-lg font-bold mb-1">正确答案</p>
          <p className="text-2xl font-bold text-gray-900">
            {current.word.word}
          </p>
        </div>
      )}
    </div>
  );
}
