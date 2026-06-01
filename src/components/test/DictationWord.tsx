"use client";

import { useState, useEffect, useRef } from "react";
import { Volume2, Turtle, Check, X } from "lucide-react";
import { useTTS } from "@/hooks/useTTS";
import { compareWords } from "@/lib/text-comparison";

interface WordItem {
  id: string;
  word: string;
  definition: string;
}

interface DictationWordProps {
  words: WordItem[];
  onComplete: (results: Array<{ wordId: string; correct: boolean; answer: string }>) => void;
}

export default function DictationWord({ words, onComplete }: DictationWordProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [results, setResults] = useState<Array<{ wordId: string; correct: boolean; answer: string }>>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const { speak, ready } = useTTS({ rate: 0.85 });
  const currentWord = words[currentIndex];

  useEffect(() => {
    if (currentWord && ready) {
      const timer = setTimeout(() => speak(currentWord.word), 300);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (feedback) {
      const timer = setTimeout(() => {
        const next = currentIndex + 1;
        if (next < words.length) {
          setCurrentIndex(next);
          setInput("");
          setFeedback(null);
          inputRef.current?.focus();
        } else {
          onComplete(results);
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [feedback, results]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = () => {
    if (!input.trim()) return;
    const correct = compareWords(input.trim(), currentWord.word);
    const newResults = [...results, { wordId: currentWord.id, correct, answer: input.trim() }];
    setResults(newResults);
    setFeedback(correct ? "correct" : "wrong");

    if (currentIndex === words.length - 1) {
      setTimeout(() => onComplete(newResults), 2000);
    }
  };

  return (
    <div className="flex flex-col items-center py-8">
      <div className="mb-4 text-sm text-gray-500">
        第 1 轮：听词拼写 · {currentIndex + 1} / {words.length}
      </div>
      <div className="h-2 w-full max-w-md rounded-full bg-gray-200 mb-8">
        <div
          className="h-2 rounded-full bg-[#58CC02] transition-all"
          style={{ width: `${((currentIndex + 1) / words.length) * 100}%` }}
        />
      </div>

      <p className="text-sm text-gray-400 mb-2">{currentWord.definition}</p>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => speak(currentWord.word)}
          className="flex items-center gap-2 rounded-full bg-[#1CB0F6] px-6 py-3 text-white hover:bg-[#1A9FE0]"
        >
          <Volume2 className="w-5 h-5" /> 正常速度
        </button>
        <button
          onClick={() => speak(currentWord.word, 0.6)}
          className="flex items-center gap-2 rounded-full bg-[#1CB0F6]/70 px-5 py-3 text-white hover:bg-[#1CB0F6]/80"
        >
          <Turtle className="w-5 h-5" /> 慢速
        </button>
      </div>

      {feedback === null ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          className="w-full max-w-md"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="输入你听到的单词..."
            autoFocus
            className="w-full rounded-xl border-2 border-gray-300 p-4 text-center text-xl focus:border-[#58CC02] focus:outline-none"
          />
          <button
            type="submit"
            className="mt-4 w-full rounded-xl bg-[#58CC02] py-3 font-bold text-white hover:bg-[#4CAD02]"
          >
            确认
          </button>
        </form>
      ) : (
        <div className="text-center">
          {feedback === "correct" ? (
            <div className="text-[#58CC02]">
              <div className="flex justify-center mb-2"><Check className="w-10 h-10" /></div>
              <p className="text-lg font-bold">正确！</p>
            </div>
          ) : (
            <div className="text-[#FF4B4B]">
              <div className="flex justify-center mb-2"><X className="w-10 h-10" /></div>
              <p className="text-lg font-bold mb-1">正确答案</p>
              <p className="text-2xl font-bold text-gray-900">
                {currentWord.word}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
