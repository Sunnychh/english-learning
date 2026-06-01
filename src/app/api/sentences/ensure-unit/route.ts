import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateSentence } from "@/lib/ai/sentence-generator";
import { UserLevel } from "@/generated/prisma/client";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const { unitId } = await request.json();

  if (!unitId) {
    return NextResponse.json({ error: "缺少 unitId" }, { status: 400 });
  }

  // Get all words in the unit
  const unitWords = await prisma.unitWord.findMany({
    where: { unitId },
    include: {
      word: {
        include: { sentences: { take: 1 } },
      },
    },
  });

  const wordsWithoutSentence = unitWords
    .map((uw) => uw.word)
    .filter((w) => w.sentences.length === 0);

  if (wordsWithoutSentence.length === 0) {
    return NextResponse.json({ total: unitWords.length, generated: 0, alreadyExisted: unitWords.length });
  }

  // Get user level for sentence generation
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { level: true },
  });
  const level = (user?.level ?? "BEGINNER") as UserLevel;

  let generated = 0;
  for (const word of wordsWithoutSentence) {
    try {
      const result = await generateSentence(word.word, word.definition, level);
      await prisma.sentence.create({
        data: {
          wordId: word.id,
          english: result.english,
          chinese: result.chinese,
          source: "AI_GENERATED",
          generatedForLevel: level,
        },
      });
      generated++;
    } catch {
      // Continue with remaining words even if one fails
    }
  }

  return NextResponse.json({
    total: unitWords.length,
    generated,
    alreadyExisted: unitWords.length - wordsWithoutSentence.length,
  });
}
