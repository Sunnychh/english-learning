"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronDown, ChevronUp, Star, Check, ArrowLeft, Trash2 } from "lucide-react";

interface WordItem {
  word: string;
  definition: string;
}

interface UnitItem {
  id: string;
  name: string;
  order: number;
  wordCount: number;
  learningCompleted: boolean;
  dictationStars: number;
  translationStars: number;
  words: WordItem[];
}

interface WordListDetail {
  id: string;
  name: string;
  description: string | null;
  isBuiltin: boolean;
  createdById: string | null;
  wordCount: number;
  units: UnitItem[];
}

function TestDropdown({ unitId }: { unitId: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const options = [
    { label: "听词拼写", href: `/test/${unitId}?mode=word` },
    { label: "句子填空", href: `/test/${unitId}?mode=fillblank` },
    { label: "整句听写", href: `/test/${unitId}?mode=sentence` },
    { label: "完整测验", href: `/test/${unitId}` },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 rounded-lg bg-[#1CB0F6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1A9FE0]"
      >
        测验
        <ChevronDown className="h-4 w-4" />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 z-10 w-32 rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
          {options.map((opt) => (
            <Link
              key={opt.label}
              href={opt.href}
              className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              onClick={() => setOpen(false)}
            >
              {opt.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function WordListDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [data, setData] = useState<WordListDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedUnits, setExpandedUnits] = useState<Set<string>>(new Set());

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

  const handleDelete = async () => {
    if (!confirm("确认删除此词表？词表及所有单词将永久删除，无法恢复。")) return;
    const res = await fetch(`/api/wordlists/${id}`, { method: "DELETE" });
    if (res.ok) {
      router.replace("/wordlists");
    }
  };

  const toggleUnit = (unitId: string) => {
    setExpandedUnits((prev) => {
      const next = new Set(prev);
      if (next.has(unitId)) next.delete(unitId);
      else next.add(unitId);
      return next;
    });
  };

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

  const renderStars = (count: number) => (
    <span className="inline-flex">
      {Array.from({ length: 3 }, (_, i) => (
        <Star
          key={i}
          className={`w-3.5 h-3.5 text-[#FF9600] ${i < count ? "fill-current" : ""}`}
        />
      ))}
    </span>
  );

  const isOwned = !data.isBuiltin && !!data.createdById;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-4 flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="inline w-4 h-4" /> 返回词表
        </button>
        {isOwned && (
          <button
            onClick={handleDelete}
            className="flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-500 hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4" /> 删除词表
          </button>
        )}
      </div>
      <h1 className="text-2xl font-bold mb-1">{data.name}</h1>
      <p className="text-sm text-gray-400 mb-6">{data.wordCount} 个单词</p>

      <div className="space-y-3">
        {data.units.map((unit) => {
          const isExpanded = expandedUnits.has(unit.id);
          return (
            <div
              key={unit.id}
              className="rounded-xl border-2 border-gray-200 hover:border-[#58CC02] transition-colors"
            >
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">{unit.name}</h3>
                    <p className="text-sm text-gray-400 mt-0.5">
                      {unit.wordCount} 个单词
                      {unit.learningCompleted && (
                        <span className="ml-2 text-[#58CC02] inline-flex items-center gap-0.5">
                          <Check className="w-3.5 h-3.5" /> 已学习
                        </span>
                      )}
                    </p>
                    {(unit.dictationStars > 0 || unit.translationStars > 0) && (
                      <div className="flex gap-4 mt-1 text-xs text-gray-400">
                        {unit.dictationStars > 0 && (
                          <span className="inline-flex items-center gap-1">
                            听写 {renderStars(unit.dictationStars)}
                          </span>
                        )}
                        {unit.translationStars > 0 && (
                          <span className="inline-flex items-center gap-1">
                            翻译 {renderStars(unit.translationStars)}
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
                    <TestDropdown unitId={unit.id} />
                  </div>
                </div>

                {unit.words.length > 0 && (
                  <button
                    onClick={() => toggleUnit(unit.id)}
                    className="mt-3 flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600"
                  >
                    {isExpanded ? (
                      <><ChevronUp className="w-4 h-4" /> 收起单词</>
                    ) : (
                      <><ChevronDown className="w-4 h-4" /> 查看单词</>
                    )}
                  </button>
                )}
              </div>

              {isExpanded && unit.words.length > 0 && (
                <div className="border-t border-gray-100 px-4 pb-4">
                  <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 pt-3">
                    {unit.words.map((w) => (
                      <div key={w.word} className="flex gap-2 text-sm min-w-0">
                        <span className="font-medium text-gray-900 shrink-0">{w.word}</span>
                        <span className="text-gray-400 truncate">{w.definition}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
