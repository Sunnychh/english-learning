"use client";

import { useState } from "react";

interface TranslationChallengeProps {
  chinese: string;
  targetWord: string;
  current: number;
  total: number;
  onSubmit: (answer: string) => void;
}

export default function TranslationChallenge({
  chinese,
  targetWord,
  current,
  total,
  onSubmit,
}: TranslationChallengeProps) {
  const [input, setInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSubmit(input.trim());
    setInput("");
  };

  return (
    <div className="flex flex-col items-center py-8">
      <div className="mb-4 text-sm text-gray-500">
        中译英 · {current} / {total}
      </div>
      <div className="h-2 w-full max-w-md rounded-full bg-gray-200 mb-8">
        <div
          className="h-2 rounded-full bg-[#CE82FF] transition-all"
          style={{ width: `${(current / total) * 100}%` }}
        />
      </div>

      <div className="mb-4 rounded-xl bg-gray-50 p-6 w-full max-w-md text-center">
        <p className="text-2xl leading-relaxed text-gray-900">{chinese}</p>
      </div>

      <p className="text-sm text-gray-400 mb-6">
        请使用单词 <span className="font-bold text-[#1CB0F6]">{targetWord}</span> 翻译上面的句子
      </p>

      <form onSubmit={handleSubmit} className="w-full max-w-md">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="输入英文翻译..."
          autoFocus
          rows={3}
          className="w-full rounded-xl border-2 border-gray-300 p-4 text-lg focus:border-[#CE82FF] focus:outline-none resize-none"
        />
        <button
          type="submit"
          className="mt-4 w-full rounded-xl bg-[#CE82FF] py-3 font-bold text-white hover:bg-[#B86FE6]"
        >
          确认
        </button>
      </form>
    </div>
  );
}
