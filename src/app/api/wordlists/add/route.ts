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
  const { wordListId } = await request.json();

  if (!wordListId) {
    return NextResponse.json({ error: "缺少词表 ID" }, { status: 400 });
  }

  // 检查是否已添加
  const existing = await prisma.userWordList.findUnique({
    where: { userId_wordListId: { userId, wordListId } },
  });

  if (existing) {
    return NextResponse.json({ message: "已添加" });
  }

  await prisma.userWordList.create({
    data: { userId, wordListId },
  });

  return NextResponse.json({ message: "添加成功" });
}
