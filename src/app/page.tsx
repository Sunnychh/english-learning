"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Home() {
  const { data: session } = useSession();
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!session?.user) return;

    const checkAssessment = async () => {
      try {
        const res = await fetch("/api/user/profile");
        const data = await res.json();
        if (!data.assessmentCompleted) {
          router.push("/assessment");
          return;
        }
      } catch {
        // ignore
      }
      setChecking(false);
    };

    checkAssessment();
  }, [session, router]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-400">加载中...</p>
      </div>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center">
      <h1 className="text-3xl font-bold">英语学习应用</h1>
    </main>
  );
}
