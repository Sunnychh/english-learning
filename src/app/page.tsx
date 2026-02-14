"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ReviewReminder from "@/components/dashboard/ReviewReminder";
import ProgressOverview from "@/components/dashboard/ProgressOverview";
import RecentActivity from "@/components/dashboard/RecentActivity";

interface DashboardData {
  user: {
    name: string | null;
    level: string;
    xp: number;
    streakDays: number;
    assessmentCompleted: boolean;
  };
  dueReviewCount: number;
  wordLists: Array<{
    id: string;
    name: string;
    totalWords: number;
    learnedWords: number;
    unitCount: number;
  }>;
  recentTests: Array<{
    id: string;
    type: string;
    score: number;
    total: number;
    unitName: string;
    createdAt: string;
  }>;
}

export default function Home() {
  const { data: session } = useSession();
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user) return;

    fetch("/api/dashboard")
      .then((res) => res.json())
      .then((d: DashboardData) => {
        if (!d.user.assessmentCompleted) {
          router.push("/assessment");
          return;
        }
        // 更新打卡
        fetch("/api/user/streak", { method: "POST" });
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [session, router]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 rounded bg-gray-200" />
          <div className="h-16 rounded-xl bg-gray-100" />
          <div className="flex gap-3">
            <div className="h-20 flex-1 rounded-xl bg-gray-100" />
            <div className="h-20 flex-1 rounded-xl bg-gray-100" />
            <div className="h-20 flex-1 rounded-xl bg-gray-100" />
          </div>
          <div className="h-32 rounded-xl bg-gray-100" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-400">加载失败，请刷新重试</p>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold mb-1">
        {data.user.name ? `你好，${data.user.name}` : "你好"}！
      </h1>
      <p className="text-sm text-gray-400 mb-6">今天也要加油学习哦</p>

      <div className="space-y-6">
        <ReviewReminder dueCount={data.dueReviewCount} />

        <ProgressOverview
          level={data.user.level}
          xp={data.user.xp}
          streakDays={data.user.streakDays}
          wordLists={data.wordLists}
        />

        <RecentActivity tests={data.recentTests} />
      </div>
    </main>
  );
}
