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
  const { unitId, score, total, details } = await request.json();

  if (!unitId || score === undefined || !total) {
    return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
  }

  const percentage = total > 0 ? score / total : 0;
  const stars = percentage >= 0.9 ? 3 : percentage >= 0.6 ? 2 : 1;

  const testResult = await prisma.testResult.create({
    data: {
      userId,
      unitId,
      type: "TRANSLATION",
      score,
      total,
      details: details || [],
    },
  });

  // 更新单元进度
  await prisma.unitProgress.upsert({
    where: { userId_unitId: { userId, unitId } },
    update: {
      translationStars: stars,
      bestTranslationScore: score,
    },
    create: {
      userId,
      unitId,
      translationStars: stars,
      bestTranslationScore: score,
    },
  });

  // 低于 60 分的创建 TRANSLATION 错题
  if (Array.isArray(details)) {
    const lowScoreItems = details.filter(
      (d: { score: number }) => d.score < 60
    );
    for (const item of lowScoreItems) {
      await prisma.mistake.upsert({
        where: {
          userId_wordId_type: {
            userId,
            wordId: item.wordId,
            type: "TRANSLATION",
          },
        },
        update: {
          wrongAnswer: item.answer,
          errorCount: { increment: 1 },
          consecutiveCorrect: 0,
          isResolved: false,
        },
        create: {
          userId,
          wordId: item.wordId,
          type: "TRANSLATION",
          wrongAnswer: item.answer,
          correctAnswer: item.referenceEnglish || "",
        },
      });
    }
  }

  return NextResponse.json({ testResult, stars });
}
