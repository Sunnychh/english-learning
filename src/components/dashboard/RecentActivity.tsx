"use client";

import { Star } from "lucide-react";

interface TestRecord {
  id: string;
  type: string;
  score: number;
  total: number;
  unitName: string;
  createdAt: string;
}

interface RecentActivityProps {
  tests: TestRecord[];
}

const typeLabels: Record<string, string> = {
  DICTATION: "听写",
  TRANSLATION: "翻译",
};

function getStars(score: number, total: number): number {
  if (total === 0) return 0;
  const pct = score / total;
  return pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : 1;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return "今天";
  if (days === 1) return "昨天";
  if (days < 7) return `${days}天前`;
  return date.toLocaleDateString("zh-CN", { month: "short", day: "numeric" });
}

export default function RecentActivity({ tests }: RecentActivityProps) {
  if (tests.length === 0) {
    return (
      <div className="text-center py-6">
        <p className="text-sm text-gray-400">暂无测试记录</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-2">最近动态</h3>
      <div className="space-y-2">
        {tests.map((test) => {
          const stars = getStars(test.score, test.total);
          return (
            <div
              key={test.id}
              className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2"
            >
              <div>
                <span className="text-sm font-medium text-gray-900">
                  {test.unitName}
                </span>
                <span className="ml-2 text-xs text-gray-400">
                  {typeLabels[test.type] || test.type}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex text-[#FF9600]">
                  {Array.from({ length: 3 }, (_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${i < stars ? "fill-current" : ""}`}
                    />
                  ))}
                </span>
                <span className="text-xs text-gray-500">
                  {test.score}/{test.total}
                </span>
                <span className="text-xs text-gray-400">
                  {formatDate(test.createdAt)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
