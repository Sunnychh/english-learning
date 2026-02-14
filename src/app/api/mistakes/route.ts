import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  const where: Record<string, unknown> = { userId, isResolved: false };
  if (type && type !== "ALL") {
    where.type = type;
  }

  const mistakes = await prisma.mistake.findMany({
    where,
    include: {
      word: {
        include: {
          sentences: { take: 1 },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  const total = mistakes.length;
  const byType = {
    SPELLING: mistakes.filter((m) => m.type === "SPELLING").length,
    LISTENING: mistakes.filter((m) => m.type === "LISTENING").length,
    TRANSLATION: mistakes.filter((m) => m.type === "TRANSLATION").length,
  };

  return NextResponse.json({ mistakes, total, byType });
}

export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const { mistakeId, correct } = await request.json();

  if (!mistakeId || correct === undefined) {
    return NextResponse.json({ error: "缺少参数" }, { status: 400 });
  }

  const mistake = await prisma.mistake.findUnique({
    where: { id: mistakeId },
  });

  if (!mistake) {
    return NextResponse.json({ error: "错题不存在" }, { status: 404 });
  }

  if (correct) {
    const newConsecutive = mistake.consecutiveCorrect + 1;
    const isResolved = newConsecutive >= 3;

    const updated = await prisma.mistake.update({
      where: { id: mistakeId },
      data: {
        consecutiveCorrect: newConsecutive,
        isResolved,
      },
    });
    return NextResponse.json(updated);
  } else {
    const updated = await prisma.mistake.update({
      where: { id: mistakeId },
      data: {
        consecutiveCorrect: 0,
        errorCount: { increment: 1 },
      },
    });
    return NextResponse.json(updated);
  }
}
