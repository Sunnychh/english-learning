import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateSM2 } from "@/lib/spaced-repetition";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const now = new Date();

  const dueWords = await prisma.learningProgress.findMany({
    where: {
      userId,
      status: { in: ["LEARNING", "MASTERED"] },
      nextReviewAt: { lte: now },
    },
    include: {
      word: {
        include: {
          sentences: { take: 1 },
        },
      },
    },
    orderBy: { nextReviewAt: "asc" },
    take: 20,
  });

  const words = dueWords.map((p) => ({
    progressId: p.id,
    wordId: p.word.id,
    word: p.word.word,
    phonetic: p.word.phonetic,
    definition: p.word.definition,
    sentence: p.word.sentences[0] || null,
    easeFactor: p.easeFactor,
    interval: p.interval,
    repetitions: p.repetitions,
  }));

  return NextResponse.json({ words, total: words.length });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const { wordId, quality } = await request.json();

  if (!wordId || quality === undefined) {
    return NextResponse.json({ error: "缺少参数" }, { status: 400 });
  }

  const progress = await prisma.learningProgress.findUnique({
    where: { userId_wordId: { userId, wordId } },
  });

  if (!progress) {
    return NextResponse.json({ error: "未找到学习记录" }, { status: 404 });
  }

  const sm2Result = calculateSM2({
    quality,
    easeFactor: progress.easeFactor,
    interval: progress.interval,
    repetitions: progress.repetitions,
  });

  const updated = await prisma.learningProgress.update({
    where: { id: progress.id },
    data: {
      easeFactor: sm2Result.easeFactor,
      interval: sm2Result.interval,
      repetitions: sm2Result.repetitions,
      nextReviewAt: sm2Result.nextReviewAt,
      lastReviewedAt: new Date(),
      status: sm2Result.repetitions >= 3 ? "MASTERED" : "LEARNING",
    },
  });

  return NextResponse.json(updated);
}
