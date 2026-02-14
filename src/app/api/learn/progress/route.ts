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
  const { wordId, status } = await request.json();

  if (!wordId || !status) {
    return NextResponse.json(
      { error: "缺少 wordId 或 status" },
      { status: 400 }
    );
  }

  const progress = await prisma.learningProgress.upsert({
    where: {
      userId_wordId: { userId, wordId },
    },
    update: {
      status,
      lastReviewedAt: new Date(),
    },
    create: {
      userId,
      wordId,
      status,
      lastReviewedAt: new Date(),
    },
  });

  return NextResponse.json(progress);
}
