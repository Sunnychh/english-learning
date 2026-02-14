"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import LearningSession from "@/components/learning/LearningSession";

interface UnitData {
  unitId: string;
  unitName: string;
  wordListName: string;
  words: Array<{
    id: string;
    word: string;
    phonetic: string | null;
    definition: string;
    sentence: { english: string; chinese: string } | null;
    status: string;
  }>;
}

export default function LearnPage() {
  const params = useParams();
  const unitId = params.unitId as string;
  const [data, setData] = useState<UnitData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/learn/${unitId}`)
      .then((res) => {
        if (!res.ok) throw new Error("加载失败");
        return res.json();
      })
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, [unitId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-lg px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-4 w-32 rounded bg-gray-200 mx-auto" />
          <div className="h-2 rounded-full bg-gray-200" />
          <div className="h-64 rounded-2xl bg-gray-100" />
          <div className="h-14 rounded-xl bg-gray-200" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-red-500">{error || "加载失败"}</p>
      </div>
    );
  }

  if (data.words.length === 0) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
        <div className="text-4xl mb-3">📭</div>
        <p className="text-gray-500">该单元暂无单词</p>
      </div>
    );
  }

  return (
    <LearningSession
      unitId={data.unitId}
      unitName={data.unitName}
      words={data.words}
    />
  );
}
