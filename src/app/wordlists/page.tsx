"use client";

import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import Link from "next/link";

interface WordListItem {
  id: string;
  name: string;
  isBuiltin: boolean;
  wordCount: number;
  unitCount: number;
  isAdded: boolean;
}

export default function WordListsPage() {
  const [lists, setLists] = useState<WordListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/wordlists")
      .then((res) => res.json())
      .then((data) => {
        setLists(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const myLists = lists.filter((l) => !l.isBuiltin);
  const builtinLists = lists.filter((l) => l.isBuiltin);

  const handleAddBuiltin = async (wordListId: string) => {
    const res = await fetch("/api/wordlists/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wordListId }),
    });
    if (res.ok) {
      setLists((prev) =>
        prev.map((l) => (l.id === wordListId ? { ...l, isAdded: true } : l))
      );
    }
  };

  const handleRemoveBuiltin = async (wordListId: string) => {
    if (!confirm("确认移除此词表？移除后可重新添加，已有学习进度不会丢失。")) return;
    const res = await fetch("/api/wordlists/remove", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wordListId }),
    });
    if (res.ok) {
      setLists((prev) =>
        prev.map((l) => (l.id === wordListId ? { ...l, isAdded: false } : l))
      );
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-400">加载中...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">我的词表</h1>
        <Link
          href="/wordlists/import"
          className="rounded-lg bg-[#58CC02] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4CAD02]"
        >
          导入词表
        </Link>
      </div>

      {myLists.length === 0 && builtinLists.length === 0 && (
        <div className="text-center py-16">
          <div className="flex justify-center mb-3"><BookOpen className="w-10 h-10 text-gray-400" /></div>
          <p className="text-gray-500">还没有词表</p>
          <p className="text-sm text-gray-400 mt-1">导入 Excel 或添加内置词表开始学习</p>
        </div>
      )}

      {myLists.length > 0 && (
        <div className="space-y-3 mb-8">
          {myLists.map((list) => (
            <Link
              key={list.id}
              href={`/wordlists/${list.id}`}
              className="block rounded-xl border border-gray-200 p-4 hover:border-[#58CC02] hover:shadow-sm transition-all"
            >
              <h3 className="font-semibold text-gray-900">{list.name}</h3>
              <p className="mt-1 text-sm text-gray-400">
                {list.wordCount} 个单词 · {list.unitCount} 个单元
              </p>
            </Link>
          ))}
        </div>
      )}

      {builtinLists.length > 0 && (
        <>
          <h2 className="mb-3 text-lg font-semibold text-gray-700">内置词表</h2>
          <div className="space-y-3">
            {builtinLists.map((list) => (
              <div
                key={list.id}
                className="flex items-center justify-between rounded-xl border border-gray-200 p-4"
              >
                <div>
                  <h3 className="font-semibold text-gray-900">{list.name}</h3>
                  <p className="mt-1 text-sm text-gray-400">
                    {list.wordCount} 个单词 · {list.unitCount} 个单元
                  </p>
                </div>
                {list.isAdded ? (
                  <div className="flex gap-2">
                    <Link
                      href={`/wordlists/${list.id}`}
                      className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-600"
                    >
                      查看
                    </Link>
                    <button
                      onClick={() => handleRemoveBuiltin(list.id)}
                      className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-500 hover:bg-gray-50"
                    >
                      移除
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => handleAddBuiltin(list.id)}
                    className="rounded-lg bg-[#1CB0F6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1A9FE0]"
                  >
                    添加
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
