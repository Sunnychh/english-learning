"use client";

import { useEffect, useState } from "react";
import MistakeList from "@/components/mistakes/MistakeList";
import MistakePractice from "@/components/mistakes/MistakePractice";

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
    sentences: Array<{ english: string; chinese: string }>;
  };
}

type FilterType = "ALL" | "SPELLING" | "LISTENING" | "TRANSLATION";

const tabs: { label: string; value: FilterType }[] = [
  { label: "全部", value: "ALL" },
  { label: "拼写", value: "SPELLING" },
  { label: "听力", value: "LISTENING" },
  { label: "翻译", value: "TRANSLATION" },
];

export default function MistakesPage() {
  const [mistakes, setMistakes] = useState<MistakeItem[]>([]);
  const [byType, setByType] = useState({ SPELLING: 0, LISTENING: 0, TRANSLATION: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>("ALL");
  const [mode, setMode] = useState<"list" | "practice">("list");

  const fetchMistakes = () => {
    setLoading(true);
    fetch(`/api/mistakes?type=${filter}`)
      .then((res) => res.json())
      .then((data) => {
        setMistakes(data.mistakes || []);
        setByType(data.byType || { SPELLING: 0, LISTENING: 0, TRANSLATION: 0 });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchMistakes();
  }, [filter]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-32 rounded bg-gray-200" />
          <div className="h-12 rounded-xl bg-gray-100" />
          <div className="h-20 rounded-xl bg-gray-100" />
          <div className="h-20 rounded-xl bg-gray-100" />
        </div>
      </div>
    );
  }

  if (mode === "practice" && mistakes.length > 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-8">
        <MistakePractice
          mistakes={mistakes}
          onComplete={() => {
            setMode("list");
            fetchMistakes();
          }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">错题本</h1>

      {/* 统计 */}
      <div className="flex gap-4 mb-6">
        <div className="rounded-lg bg-[#FF4B4B]/10 px-4 py-2 text-center">
          <div className="text-lg font-bold text-[#FF4B4B]">{byType.SPELLING}</div>
          <div className="text-xs text-gray-500">拼写</div>
        </div>
        <div className="rounded-lg bg-[#FF9600]/10 px-4 py-2 text-center">
          <div className="text-lg font-bold text-[#FF9600]">{byType.LISTENING}</div>
          <div className="text-xs text-gray-500">听力</div>
        </div>
        <div className="rounded-lg bg-[#CE82FF]/10 px-4 py-2 text-center">
          <div className="text-lg font-bold text-[#CE82FF]">{byType.TRANSLATION}</div>
          <div className="text-xs text-gray-500">翻译</div>
        </div>
      </div>

      {/* 标签页 */}
      <div className="flex gap-2 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              filter === tab.value
                ? "bg-gray-900 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <MistakeList
        mistakes={mistakes}
        onPractice={() => setMode("practice")}
      />
    </div>
  );
}
