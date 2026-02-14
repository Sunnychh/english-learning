import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateSentence } from "@/lib/ai/sentence-generator";
import { UserLevel } from "@/generated/prisma/client";

// 简易频率限制：每用户每分钟 10 次
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(userId);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(userId, { count: 1, resetAt: now + 60000 });
    return true;
  }

  if (entry.count >= 10) return false;
  entry.count++;
  return true;
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;

  if (!checkRateLimit(userId)) {
    return NextResponse.json(
      { error: "请求过于频繁，请稍后再试" },
      { status: 429 }
    );
  }

  const { wordId } = await request.json();

  if (!wordId) {
    return NextResponse.json({ error: "缺少 wordId" }, { status: 400 });
  }

  // 检查是否已有例句
  const existing = await prisma.sentence.findFirst({
    where: { wordId },
  });

  if (existing) {
    return NextResponse.json(existing);
  }

  // 获取单词和用户等级
  const [word, user] = await Promise.all([
    prisma.word.findUnique({ where: { id: wordId } }),
    prisma.user.findUnique({
      where: { id: userId },
      select: { level: true },
    }),
  ]);

  if (!word) {
    return NextResponse.json({ error: "单词不存在" }, { status: 404 });
  }

  const level = (user?.level || "BEGINNER") as UserLevel;
  const generated = await generateSentence(word.word, word.definition, level);

  const sentence = await prisma.sentence.create({
    data: {
      wordId,
      english: generated.english,
      chinese: generated.chinese,
      source: "AI_GENERATED",
      generatedForLevel: level,
    },
  });

  return NextResponse.json(sentence);
}
