"use client";

import Link from "next/link";

interface ReviewReminderProps {
  dueCount: number;
}

export default function ReviewReminder({ dueCount }: ReviewReminderProps) {
  if (dueCount === 0) {
    return (
      <div className="rounded-xl bg-[#58CC02]/10 p-4 text-center">
        <p className="font-semibold text-[#58CC02]">今日复习已全部完成！</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-[#1CB0F6]/10 p-4 flex items-center justify-between">
      <div>
        <p className="font-semibold text-gray-900">
          今日还有 <span className="text-[#1CB0F6]">{dueCount}</span> 个单词待复习
        </p>
        <p className="text-sm text-gray-500 mt-0.5">坚持复习，记忆更牢固</p>
      </div>
      <Link
        href="/daily-review"
        className="rounded-lg bg-[#1CB0F6] px-4 py-2 text-sm font-bold text-white hover:bg-[#1A9FE0] shrink-0"
      >
        开始复习
      </Link>
    </div>
  );
}
