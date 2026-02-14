"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

interface UnitItem {
  id: string;
  name: string;
  order: number;
  wordCount: number;
  learningCompleted: boolean;
  dictationStars: number;
  translationStars: number;
}

interface WordListDetail {
  id: string;
  name: string;
  description: string | null;
  wordCount: number;
  units: UnitItem[];
}

export default function WordListDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [data, setData] = useState<WordListDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/wordlists/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("加载失败");
        return res.json();
      })
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 rounded bg-gray-200" />
          <div className="h-4 w-24 rounded bg-gray-200" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-gray-100" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-red-500">词表不存在</p>
      </div>
    );
  }

  const renderStars = (count: number) => {
    return "★".repeat(count) + "☆".repeat(3 - count);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <button
        onClick={() => router.back()}
        className="mb-4 text-sm text-gray-500 hover:text-gray-700"
      >
        ← 返回词表
      </button>
      <h1 className="text-2xl font-bold mb-1">{data.name}</h1>
      <p className="text-sm text-gray-400 mb-6">{data.wordCount} 个单词</p>

      <div className="space-y-3">
        {data.units.map((unit) => (
          <div
            key={unit.id}
            className="rounded-xl border-2 border-gray-200 p-4 hover:border-[#58CC02] transition-colors"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">{unit.name}</h3>
                <p className="text-sm text-gray-400 mt-0.5">
                  {unit.wordCount} 个单词
                  {unit.learningCompleted && (
                    <span className="ml-2 text-[#58CC02]">✓ 已学习</span>
                  )}
                </p>
                {(unit.dictationStars > 0 || unit.translationStars > 0) && (
                  <div className="flex gap-4 mt-1 text-xs text-gray-400">
                    {unit.dictationStars > 0 && (
                      <span>
                        听写{" "}
                        <span className="text-[#FF9600]">
                          {renderStars(unit.dictationStars)}
                        </span>
                      </span>
                    )}
                    {unit.translationStars > 0 && (
                      <span>
                        翻译{" "}
                        <span className="text-[#FF9600]">
                          {renderStars(unit.translationStars)}
                        </span>
                      </span>
                    )}
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/learn/${unit.id}`}
                  className="rounded-lg bg-[#58CC02] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4CAD02]"
                >
                  {unit.learningCompleted ? "复习" : "学习"}
                </Link>
                {unit.learningCompleted && (
                  <Link
                    href={`/test/${unit.id}`}
                    className="rounded-lg bg-[#1CB0F6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1A9FE0]"
                  >
                    测验
                  </Link>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
