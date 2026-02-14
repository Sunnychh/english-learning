import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const { unitId, type, score, total, details } = await request.json();

  if (!unitId || !type || score === undefined || !total) {
    return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
  }

  const percentage = total > 0 ? score / total : 0;
  const stars = percentage >= 0.9 ? 3 : percentage >= 0.6 ? 2 : 1;

  // 保存测试记录
  const testResult = await prisma.testResult.create({
    data: {
      userId,
      unitId,
      type,
      score,
      total,
      details: details || [],
    },
  });

  // 更新单元进度
  const progressUpdate: Record<string, unknown> = {};
  if (type === "DICTATION") {
    progressUpdate.dictationStars = stars;
    progressUpdate.bestDictationScore = score;
    progressUpdate.learningCompleted = true;
  } else if (type === "TRANSLATION") {
    progressUpdate.translationStars = stars;
    progressUpdate.bestTranslationScore = score;
  }

  await prisma.unitProgress.upsert({
    where: { userId_unitId: { userId, unitId } },
    update: progressUpdate,
    create: {
      userId,
      unitId,
      ...progressUpdate,
    },
  });

  // 为错误答案创建 Mistake 记录
  if (Array.isArray(details)) {
    const mistakes = details.filter(
      (d: { correct: boolean }) => !d.correct
    );
    for (const mistake of mistakes) {
      const mistakeType =
        type === "DICTATION" ? "SPELLING" : "TRANSLATION";
      await prisma.mistake.upsert({
        where: {
          userId_wordId_type: {
            userId,
            wordId: mistake.wordId,
            type: mistakeType,
          },
        },
        update: {
          wrongAnswer: mistake.answer,
          errorCount: { increment: 1 },
          consecutiveCorrect: 0,
          isResolved: false,
        },
        create: {
          userId,
          wordId: mistake.wordId,
          type: mistakeType,
          wrongAnswer: mistake.answer,
          correctAnswer: mistake.wordId,
        },
      });
    }
  }

  return NextResponse.json({ testResult, stars });
}
