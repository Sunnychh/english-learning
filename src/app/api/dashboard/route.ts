import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const now = new Date();

  const [user, dueReviewCount, recentTests, wordListProgress] =
    await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          level: true,
          xp: true,
          streakDays: true,
          assessmentCompleted: true,
          name: true,
        },
      }),
      prisma.learningProgress.count({
        where: {
          userId,
          status: { in: ["LEARNING", "MASTERED"] },
          nextReviewAt: { lte: now },
        },
      }),
      prisma.testResult.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          unit: { select: { name: true } },
        },
      }),
      prisma.userWordList.findMany({
        where: { userId },
        include: {
          wordList: {
            include: {
              words: { select: { id: true } },
              units: { select: { id: true } },
            },
          },
        },
      }),
    ]);

  // 计算各词表学习进度
  const progressPromises = wordListProgress.map(async (uwl) => {
    const wordIds = uwl.wordList.words.map((w) => w.id);
    const learnedCount = wordIds.length > 0
      ? await prisma.learningProgress.count({
          where: {
            userId,
            wordId: { in: wordIds },
            status: { in: ["LEARNING", "MASTERED"] },
          },
        })
      : 0;

    return {
      id: uwl.wordList.id,
      name: uwl.wordList.name,
      totalWords: wordIds.length,
      learnedWords: learnedCount,
      unitCount: uwl.wordList.units.length,
    };
  });

  const wordLists = await Promise.all(progressPromises);

  return NextResponse.json({
    user: {
      name: user?.name,
      level: user?.level,
      xp: user?.xp ?? 0,
      streakDays: user?.streakDays ?? 0,
      assessmentCompleted: user?.assessmentCompleted ?? false,
    },
    dueReviewCount,
    wordLists,
    recentTests: recentTests.map((t) => ({
      id: t.id,
      type: t.type,
      score: t.score,
      total: t.total,
      unitName: t.unit.name,
      createdAt: t.createdAt,
    })),
  });
}
