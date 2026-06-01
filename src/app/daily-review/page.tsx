"use client";

import { useEffect, useState } from "react";
import { PartyPopper } from "lucide-react";
import ReviewSession from "@/components/review/ReviewSession";

interface ReviewWord {
  progressId: string;
  wordId: string;
  word: string;
  phonetic: string | null;
  definition: string;
  sentence: { english: string; chinese: string } | null;
}

export default function DailyReviewPage() {
  const [words, setWords] = useState<ReviewWord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/daily-review")
      .then((res) => res.json())
      .then((data) => {
        setWords(data.words || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-lg px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-4 w-32 rounded bg-gray-200 mx-auto" />
          <div className="h-2 rounded-full bg-gray-200" />
          <div className="h-64 rounded-2xl bg-gray-100" />
        </div>
      </div>
    );
  }

  if (words.length === 0) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
        <div className="flex justify-center mb-4"><PartyPopper className="w-14 h-14 text-[#FF9600]" /></div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          今日全部完成！
        </h2>
        <p className="text-gray-500">没有需要复习的单词，继续保持！</p>
      </div>
    );
  }

  return <ReviewSession words={words} />;
}
