"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { PenLine, Loader2 } from "lucide-react";
import TestSession from "@/components/test/TestSession";

interface WordData {
  id: string;
  word: string;
  definition: string;
  sentence: { english: string; chinese: string } | null;
  status: string;
}

interface UnitData {
  unitId: string;
  unitName: string;
  words: WordData[];
}

function TestPageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const unitId = params.unitId as string;
  const mode = searchParams.get("mode") as "word" | "fillblank" | "sentence" | null;
  const [data, setData] = useState<UnitData | null>(null);
  const [loading, setLoading] = useState(true);
  const [preparingSentences, setPreparingSentences] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch(`/api/learn/${unitId}`);
        if (!res.ok) throw new Error("加载失败");
        const d: UnitData = await res.json();

        // Practice mode: use all words; full test: only learned words
        const words = mode
          ? d.words
          : d.words.filter(
              (w) => w.status === "LEARNING" || w.status === "MASTERED"
            );

        if (cancelled) return;

        // Pre-generate sentences for modes that need them (except word-spelling mode)
        const needsSentences = mode !== "word";
        const hasMissingSentences = words.some((w) => !w.sentence);

        if (needsSentences && hasMissingSentences) {
          setPreparingSentences(true);
          await fetch("/api/sentences/ensure-unit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ unitId }),
          });

          if (cancelled) return;

          // Reload data after sentence generation
          const res2 = await fetch(`/api/learn/${unitId}`);
          if (!res2.ok) throw new Error("加载失败");
          const d2: UnitData = await res2.json();
          const words2 = mode
            ? d2.words
            : d2.words.filter(
                (w) => w.status === "LEARNING" || w.status === "MASTERED"
              );
          setData({ ...d2, words: words2 });
          setPreparingSentences(false);
          setLoading(false);
          return;
        }

        setData({ ...d, words });
        setLoading(false);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "加载失败");
          setLoading(false);
        }
      }
    }

    load();
    return () => { cancelled = true; };
  }, [unitId, mode]);

  if (loading || preparingSentences) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1CB0F6] mx-auto mb-3" />
        <p className="text-gray-500">
          {preparingSentences ? "正在生成例句，请稍候..." : "加载中..."}
        </p>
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
        <div className="flex justify-center mb-3"><PenLine className="w-10 h-10 text-gray-400" /></div>
        <p className="text-gray-500">
          {mode ? "此单元暂无单词" : "请先完成学习再进行测验"}
        </p>
        {!mode && (
          <p className="text-sm text-gray-400 mt-1">需要先学习单词才能开始测验</p>
        )}
      </div>
    );
  }

  return (
    <TestSession
      unitId={data.unitId}
      unitName={data.unitName}
      words={data.words}
      mode={mode ?? undefined}
    />
  );
}

export default function TestPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#1CB0F6] mx-auto mb-3" />
          <p className="text-gray-500">加载中...</p>
        </div>
      }
    >
      <TestPageContent />
    </Suspense>
  );
}
