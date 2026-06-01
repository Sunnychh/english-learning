import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateSentence } from "@/lib/ai/sentence-generator";
import { UserLevel } from "@/generated/prisma/client";

// 简易频率限制：每用户每分钟 30 次（覆盖连续 3 个 Unit × 10 词）
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(userId: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  const entry = rateLimitMap.get(userId);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(userId, { count: 1, resetAt: now + 60000 });
    return { allowed: true };
  }

  if (entry.count >= 30) {
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
    return { allowed: false, retryAfter };
  }
  entry.count++;
  return { allowed: true };
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;

  const rateCheck = checkRateLimit(userId);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      { error: "请求过于频繁，请稍后再试" },
      {
        status: 429,
        headers: { "Retry-After": String(rateCheck.retryAfter ?? 10) },
      }
    );
  }

  const { wordId, regenerate } = await request.json();

  if (!wordId) {
    return NextResponse.json({ error: "缺少 wordId" }, { status: 400 });
  }

  // 非重新生成时，优先返回已有例句
  if (!regenerate) {
    const existing = await prisma.sentence.findFirst({
      where: { wordId },
    });

    if (existing) {
      return NextResponse.json(existing);
    }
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

  try {
    const generated = await generateSentence(word.word, word.definition, level);

    // 重新生成时删除旧例句
    if (regenerate) {
      await prisma.sentence.deleteMany({ where: { wordId } });
    }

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
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[sentence-generate] error:", message);

    // 区分 API 配置问题和临时错误
    const isConfigError = message.includes("not configured") || message.includes("ModelNotOpen");
    return NextResponse.json(
      {
        error: isConfigError
          ? "AI 服务未配置或模型未激活，请检查 Volcengine 控制台"
          : "例句生成失败，请稍后重试",
      },
      { status: 502 }
    );
  }
}
