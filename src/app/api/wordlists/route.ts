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

  // 获取用户自己的词表
  const userWordLists = await prisma.userWordList.findMany({
    where: { userId },
    select: { wordListId: true },
  });
  const addedIds = new Set(userWordLists.map((uwl) => uwl.wordListId));

  // 获取所有相关词表（用户自己的 + 内置的）
  const wordLists = await prisma.wordList.findMany({
    where: {
      OR: [{ createdById: userId }, { isBuiltin: true }],
    },
    include: {
      _count: {
        select: { words: true, units: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const result = wordLists.map((wl) => ({
    id: wl.id,
    name: wl.name,
    isBuiltin: wl.isBuiltin,
    wordCount: wl._count.words,
    unitCount: wl._count.units,
    isAdded: addedIds.has(wl.id),
  }));

  return NextResponse.json(result);
}
