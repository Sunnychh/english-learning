"use client";

import Link from "next/link";
import { Zap, Flame, ArrowRight } from "lucide-react";

interface WordListProgress {
  id: string;
  name: string;
  totalWords: number;
  learnedWords: number;
  unitCount: number;
}

interface ProgressOverviewProps {
  level: string;
  xp: number;
  streakDays: number;
  wordLists: WordListProgress[];
}

const levelLabels: Record<string, string> = {
  BEGINNER: "初级",
  INTERMEDIATE: "中级",
  ADVANCED: "高级",
};

const levelColors: Record<string, string> = {
  BEGINNER: "bg-[#58CC02] text-white",
  INTERMEDIATE: "bg-[#1CB0F6] text-white",
  ADVANCED: "bg-[#CE82FF] text-white",
};

export default function ProgressOverview({
  level,
  xp,
  streakDays,
  wordLists,
}: ProgressOverviewProps) {
  return (
    <div className="space-y-4">
      {/* 用户统计 */}
      <div className="flex gap-3">
        <div className={`rounded-xl px-4 py-3 text-center ${levelColors[level] || "bg-gray-200"}`}>
          <div className="text-xs opacity-80">等级</div>
          <div className="text-lg font-bold">{levelLabels[level] || level}</div>
        </div>
        <div className="rounded-xl bg-[#FF9600]/10 px-4 py-3 text-center flex-1">
          <div className="text-xs text-gray-500">经验值</div>
          <div className="text-lg font-bold text-[#FF9600] flex items-center justify-center gap-1"><Zap className="w-5 h-5" /> {xp}</div>
        </div>
        <div className="rounded-xl bg-[#FF4B4B]/10 px-4 py-3 text-center flex-1">
          <div className="text-xs text-gray-500">连续打卡</div>
          <div className="text-lg font-bold text-[#FF4B4B] flex items-center justify-center gap-1"><Flame className="w-5 h-5" /> {streakDays}天</div>
        </div>
      </div>

      {/* 词表进度 */}
      {wordLists.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">学习进度</h3>
          <div className="space-y-2">
            {wordLists.map((wl) => {
              const percent =
                wl.totalWords > 0
                  ? Math.round((wl.learnedWords / wl.totalWords) * 100)
                  : 0;
              return (
                <Link
                  key={wl.id}
                  href={`/wordlists/${wl.id}`}
                  className="block rounded-lg border border-gray-200 p-3 hover:border-[#58CC02] transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900">
                      {wl.name}
                    </span>
                    <span className="text-xs text-gray-400">
                      {wl.learnedWords}/{wl.totalWords} · {percent}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-gray-200">
                    <div
                      className="h-1.5 rounded-full bg-[#58CC02] transition-all"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {wordLists.length === 0 && (
        <div className="rounded-xl border-2 border-dashed border-gray-300 p-6 text-center">
          <p className="text-gray-500 mb-2">还没有词表</p>
          <Link
            href="/wordlists"
            className="text-sm font-semibold text-[#58CC02] hover:underline"
          >
            去添加词表 <ArrowRight className="inline w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
