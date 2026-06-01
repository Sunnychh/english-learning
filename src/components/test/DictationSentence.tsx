"use client";

import { useState, useEffect } from "react";
import { Volume2, Turtle } from "lucide-react";
import { useTTS } from "@/hooks/useTTS";
import { compareSentence, normalizeText } from "@/lib/text-comparison";

interface SentenceItem {
  wordId: string;
  word: string;
  sentence: { english: string; chinese: string };
}

interface DictationSentenceProps {
  items: SentenceItem[];
  onComplete: (results: Array<{ wordId: string; correct: boolean; answer: string; score: number; total: number }>) => void;
}

export default function DictationSentence({
  items,
  onComplete,
}: DictationSentenceProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [input, setInput] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [currentResult, setCurrentResult] = useState<ReturnType<typeof compareSentence> | null>(null);
  const [results, setResults] = useState<Array<{ wordId: string; correct: boolean; answer: string; score: number; total: number }>>([]);

  const { speak, ready } = useTTS({ rate: 0.8 });
  const current = items[currentIndex];

  useEffect(() => {
    if (current && ready) {
      const timer = setTimeout(() => speak(current.sentence.english), 300);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = () => {
    if (!input.trim()) return;
    const result = compareSentence(input.trim(), current.sentence.english);
    setCurrentResult(result);
    setShowResult(true);

    const isCorrect = result.score === result.total;
    const newResults = [
      ...results,
      {
        wordId: current.wordId,
        correct: isCorrect,
        answer: input.trim(),
        score: result.score,
        total: result.total,
      },
    ];
    setResults(newResults);
  };

  const handleNext = () => {
    const next = currentIndex + 1;
    if (next < items.length) {
      setCurrentIndex(next);
      setInput("");
      setShowResult(false);
      setCurrentResult(null);
    } else {
      onComplete(results);
    }
  };

  // 渲染逐词 diff
  const renderDiff = () => {
    if (!currentResult) return null;
    const answerWords = normalizeText(current.sentence.english).split(" ");
    const inputWords = normalizeText(input).split(" ").filter(Boolean);
    const errorIndices = new Set(currentResult.errors.map((e) => e.index));

    return (
      <div className="space-y-3">
        <p className="text-sm text-gray-500">你的答案：</p>
        <p className="text-lg leading-relaxed">
          {answerWords.map((word, i) => {
            const userWord = inputWords[i];
            const isError = errorIndices.has(i);
            return (
              <span
                key={i}
                className={`inline-block px-0.5 rounded ${
                  isError
                    ? "bg-red-100 text-[#FF4B4B] line-through"
                    : "text-[#58CC02]"
                }`}
              >
                {userWord || "___"}{" "}
              </span>
            );
          })}
        </p>
        <p className="text-sm text-gray-500">正确答案：</p>
        <p className="text-lg leading-relaxed text-gray-900">
          {current.sentence.english}
        </p>
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center py-8">
      <div className="mb-4 text-sm text-gray-500">
        第 3 轮：整句听写 · {currentIndex + 1} / {items.length}
      </div>
      <div className="h-2 w-full max-w-md rounded-full bg-gray-200 mb-8">
        <div
          className="h-2 rounded-full bg-[#FF9600] transition-all"
          style={{ width: `${((currentIndex + 1) / items.length) * 100}%` }}
        />
      </div>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => speak(current.sentence.english)}
          className="flex items-center gap-2 rounded-full bg-[#FF9600] px-6 py-3 text-white hover:bg-[#E68600]"
        >
          <Volume2 className="w-5 h-5" /> 正常速度
        </button>
        <button
          onClick={() => speak(current.sentence.english, 0.55)}
          className="flex items-center gap-2 rounded-full bg-[#FF9600]/70 px-5 py-3 text-white hover:bg-[#FF9600]/80"
        >
          <Turtle className="w-5 h-5" /> 慢速
        </button>
      </div>

      {!showResult ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          className="w-full max-w-md"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="输入你听到的完整句子..."
            autoFocus
            rows={3}
            className="w-full rounded-xl border-2 border-gray-300 p-4 text-lg focus:border-[#FF9600] focus:outline-none resize-none"
          />
          <button
            type="submit"
            className="mt-4 w-full rounded-xl bg-[#FF9600] py-3 font-bold text-white hover:bg-[#E68600]"
          >
            确认
          </button>
        </form>
      ) : (
        <div className="w-full max-w-md">
          <div className="rounded-xl bg-gray-50 p-4 mb-4">
            <div className="text-center mb-3">
              <span className="text-2xl font-bold">
                {currentResult!.score} / {currentResult!.total}
              </span>
            </div>
            {renderDiff()}
          </div>
          <button
            onClick={handleNext}
            className="w-full rounded-xl bg-[#FF9600] py-3 font-bold text-white hover:bg-[#E68600]"
          >
            {currentIndex === items.length - 1 ? "查看结果" : "下一句"}
          </button>
        </div>
      )}
    </div>
  );
}
